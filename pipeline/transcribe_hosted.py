"""
Hosted transcription: the vlog's sound sent to a speech-to-text service instead of the speech model on this server.

TRANSCRIBE_PROVIDER=groq (Groq's Whisper, GROQ_API_KEY) or openai (OpenAI's, OPENAI_API_KEY); anything else, or no key,
= the speech model on this server (pipeline/transcribe.py), which is also used whenever the service fails. Both speak
the same API (POST /audio/transcriptions, word times in verbose_json).

The sound is sent in pieces of about CHUNK seconds (each cut at its quietest moment near the mark, so no word is cut in
two), PARALLEL at a time, as 16 kHz mono FLAC (at most about 2.6 MB a minute, so a 5-minute piece stays under the
services' 25 MB limit). Words come back on each piece's clock and are moved onto the vlog's. Pause / Stop: the caller's tick() raises, which ends the wait at once
(pieces still in flight are dropped); what's fully heard so far is kept, in order, so a resume carries on from there.
"""
import concurrent.futures as cf
import json
import os
import re
import subprocess
import time
import urllib.error
import urllib.request
import uuid

import numpy as np

from pipeline.ffmpeg import ffmpeg_exe
from pipeline.text import fmt_mmss

SAMPLE_RATE = 16000
PROVIDERS = {
    "groq": {"name": "Groq", "key": "GROQ_API_KEY", "model": "whisper-large-v3-turbo",
             "url": "https://api.groq.com/openai/v1/audio/transcriptions"},
    "openai": {"name": "OpenAI", "key": "OPENAI_API_KEY", "model": "whisper-1",
               "url": "https://api.openai.com/v1/audio/transcriptions"},
}
SEARCH = 8.0  # seconds either side of a piece's mark to look for its quietest moment
TIMEOUT = 180  # seconds for one piece's answer
RETRY_WAITS = (2, 6, 15)  # seconds before asking again when the service is busy (429) or failing (5xx)


def chunk_seconds():
    return max(60, int(os.getenv("TRANSCRIBE_CHUNK_SECONDS") or 300))


def parallel():
    return max(1, min(8, int(os.getenv("TRANSCRIBE_PARALLEL") or 4)))


def provider():
    """The speech-to-text service to use ("groq" / "openai"), or None: the speech model on this server."""
    name = (os.getenv("TRANSCRIBE_PROVIDER") or "local").strip().lower()
    p = PROVIDERS.get(name)
    return name if p and os.getenv(p["key"]) else None


def model_of(name):
    return (os.getenv("TRANSCRIBE_MODEL") or "").strip() or PROVIDERS[name]["model"]


def pieces(audio, chunk=None):
    """[(start, end)] in samples covering the audio, each about `chunk` seconds, cut at the quietest 0.2 s near the mark."""
    chunk = int((chunk or chunk_seconds()) * SAMPLE_RATE)
    n, win, out, a = len(audio), SAMPLE_RATE // 5, [], 0
    while n - a > chunk + SEARCH * SAMPLE_RATE:
        mark, reach = a + chunk, int(SEARCH * SAMPLE_RATE)
        lo, hi = mark - reach, min(n - win, mark + reach)
        sums = np.concatenate(([0.0], np.cumsum(np.abs(audio[lo:hi + win]), dtype=np.float64)))
        loud = (sums[win:] - sums[:-win])[: hi - lo + 1]  # the sound in each 0.2 s window
        if len(loud):
            step = loud[::160]  # every 10 ms
            quiet = np.flatnonzero(step <= step.min() * 1.0001 + 1e-6)  # the quietest (several when it's all silent)
            at = lo + quiet * 160 + win // 2
            cut = int(at[np.argmin(np.abs(at - mark))])  # of those, the one nearest the mark
        else:
            cut = mark
        out.append((a, cut))
        a = cut
    out.append((a, n))
    return out


def flac(samples):
    """16 kHz mono float32 samples -> FLAC bytes (FFmpeg's own encoder)."""
    r = subprocess.run([ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(SAMPLE_RATE),
                        "-ac", "1", "-i", "pipe:0", "-c:a", "flac", "-f", "flac", "pipe:1"],
                       input=np.asarray(samples, dtype=np.float32).tobytes(), capture_output=True)
    if r.returncode:
        raise RuntimeError(f"FFmpeg couldn't prepare the sound: {r.stderr.decode(errors='replace')[-300:]}")
    return r.stdout


def _form(fields, data):
    """multipart/form-data body with the fields and the sound as `file`."""
    b = uuid.uuid4().hex
    out = bytearray()
    for k, v in fields:
        out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    out += (f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="sound.flac"\r\n'
            f"Content-Type: audio/flac\r\n\r\n").encode() + data + f"\r\n--{b}--\r\n".encode()
    return bytes(out), f"multipart/form-data; boundary={b}"


def _ask(name, data, language):
    """One piece to the service: its answer (verbose_json, with "words" and "segments"). The outside call (faked in tests)."""
    p = PROVIDERS[name]
    fields = [("model", model_of(name)), ("response_format", "verbose_json"), ("temperature", "0"),
              ("timestamp_granularities[]", "word"), ("timestamp_granularities[]", "segment")]
    if language:
        fields.append(("language", language))
    body, ctype = _form(fields, data)
    for k, wait in enumerate((0,) + RETRY_WAITS):
        time.sleep(wait)
        req = urllib.request.Request(p["url"], data=body, method="POST",
                                     headers={"Authorization": f"Bearer {os.getenv(p['key'])}", "Content-Type": ctype,
                                              "User-Agent": "pitcrew-transcribe"})
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:300]
            if e.code in (429, 500, 502, 503, 504) and k < len(RETRY_WAITS):
                continue
            raise RuntimeError(f"{p['name']} answered {e.code}: {detail}") from None
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if k < len(RETRY_WAITS):
                continue
            raise RuntimeError(f"Couldn't reach {p['name']}: {e}") from None
    raise RuntimeError(f"{p['name']} didn't answer")


_PLAIN = re.compile(r"[^\w']+")


def _plain(t):
    return _PLAIN.sub("", t.lower())


def punctuate(words, segments):
    """Word times usually come without punctuation or capitals; the segments' text has them. Each word takes its
    spelling from the segment text where the two agree (sentences end in . ? ! again: captions and the AI need them)."""
    tokens = [t for s in segments or [] for t in str(s.get("text", "")).split()]
    out, k = [], 0
    for w in words:
        word = w["w"]
        for j in range(k, min(k + 4, len(tokens))):
            if _plain(tokens[j]) and _plain(tokens[j]) == _plain(word):
                word, k = tokens[j], j + 1
                break
        out.append({**w, "w": word})
    return out


def piece_words(name, samples, language):
    """The words of one piece, on its own clock: [{"w", "s", "e"}]."""
    if len(samples) < SAMPLE_RATE // 2:
        return []
    ans = _ask(name, flac(samples), language)
    raw = [{"w": str(x.get("word", "")).strip(), "s": float(x["start"]), "e": float(x["end"])}
           for x in ans.get("words") or [] if str(x.get("word", "")).strip()]
    if not raw and (ans.get("text") or "").strip():
        raise RuntimeError(f"{PROVIDERS[name]['name']} sent the text without word times")
    return punctuate(raw, ans.get("segments"))


def transcribe_words(name, audio, base, total, language, tick, state, save):
    """Every word of `audio` (what's left of the vlog, from vlog second `base`) into state["words"] on the vlog's clock,
    state["upto"] kept at the end of what's fully heard. tick(pct, msg) is called at least every 0.5 s and may raise
    (Pause / Stop): the wait ends then. Any failure of the service raises RuntimeError (the caller listens itself)."""
    ranges = pieces(audio)
    pool = cf.ThreadPoolExecutor(max_workers=parallel(), thread_name_prefix="transcribe")
    try:
        futs = {pool.submit(piece_words, name, audio[a:b], language): k for k, (a, b) in enumerate(ranges)}
        done, nxt = {}, 0
        pending = set(futs)
        while pending:
            finished, pending = cf.wait(pending, timeout=0.5, return_when=cf.FIRST_COMPLETED)
            for f in finished:
                done[futs[f]] = f.result()  # (a failure raises here)
            moved = False
            while nxt in done:  # in order, so a resume starts after the last piece fully heard
                off = base + ranges[nxt][0] / SAMPLE_RATE
                state["words"].extend({"w": w["w"], "s": round(w["s"] + off, 2), "e": round(w["e"] + off, 2)}
                                      for w in done.pop(nxt))
                state["upto"] = base + ranges[nxt][1] / SAMPLE_RATE
                nxt, moved = nxt + 1, True
            if moved:
                save()
            heard = state["upto"]
            tick(min(99, heard / max(total, 1) * 100),
                 f"Transcribed {fmt_mmss(heard)} of {fmt_mmss(total)}" if heard > base else "Listening to the video")
        return state["words"]
    finally:
        pool.shutdown(wait=False, cancel_futures=True)
