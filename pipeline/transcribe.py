"""
Transcription: every word of the vlog with exact timings (faster-whisper).

Runs the same on a laptop or a cloud server: an NVIDIA GPU is used automatically when present.
Tune with WHISPER_MODEL / WHISPER_DEVICE / WHISPER_BATCH_SIZE / WHISPER_THREADS / WHISPER_LANGUAGE.
With TRANSCRIBE_PROVIDER=groq / openai the sound goes to that speech-to-text service instead (much quicker on a small
server; pipeline/transcribe_hosted.py), and this machine's speech model is the fallback.

Pit Crew is English-only for now: WHISPER_LANGUAGE defaults to "en", so the language is never guessed
(guessing once turned an English vlog into Welsh, and a Hinglish vlog into invented English). Set
WHISPER_LANGUAGE=auto to let Whisper work it out instead.

Stopping part-way loses nothing: when the progress callback raises (Pause), the words so far are saved beside the
transcript (transcript.partial.json, also every SAVE_EVERY seconds in case the server restarts), and the next run
listens from where that stopped.
"""
import json
import os
import re
import subprocess
import threading
import time
from pathlib import Path

from pipeline import transcribe_hosted
from pipeline.ffmpeg import ffmpeg_exe
from pipeline.text import fmt_mmss


SAMPLE_RATE = 16000  # what Whisper expects
SAVE_EVERY = 30  # seconds between saves of the words so far
_LOCKS = {}  # transcript file -> lock: a run that was left behind finishes saving before the next one reads it
_LOCKS_GUARD = threading.Lock()


class _Halted(Exception):
    """The progress callback raised: why is the exception to pass on, once the words so far are saved."""

    def __init__(self, why):
        super().__init__(str(why))
        self.why = why


def load_audio(video_path):
    """Decode the soundtrack with FFmpeg (16 kHz mono) instead of faster-whisper's own decoder.

    faster-whisper's built-in decoder relies on the PyAV library, and newer PyAV releases
    break it ("open() got an unexpected keyword argument 'metadata_errors'").
    FFmpeg is already required for editing, so this works on every machine.
    """
    import numpy as np

    p = subprocess.run(
        [ffmpeg_exe(), "-nostdin", "-v", "error", "-i", str(video_path), "-vn",
         "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "-"],
        capture_output=True,
    )
    if p.returncode != 0:
        tail = "\n".join(p.stderr.decode("utf-8", "replace").strip().splitlines()[-8:])
        raise RuntimeError(f"Couldn't read the audio from this video.\n{tail}")
    audio = np.frombuffer(p.stdout, dtype=np.float32)
    if audio.size < SAMPLE_RATE:
        raise RuntimeError("This video has no usable sound, so there's nothing to transcribe.")
    return audio


# Transcription runs the same way everywhere: faster-whisper uses an NVIDIA GPU when the machine
# has one (e.g. a GPU cloud server) and the processor otherwise. Nothing here is specific to one
# kind of computer; tune it per machine with the WHISPER_* settings in .env / the environment.
_MODELS = {}


def available_cpus():
    try:
        return len(os.sched_getaffinity(0))  # respects CPU limits on Linux servers
    except AttributeError:
        return os.cpu_count() or 4


def whisper_model(model_name):
    """Load the speech model once per process and reuse it for every job."""
    from faster_whisper import WhisperModel

    device = os.getenv("WHISPER_DEVICE", "auto")             # auto | cpu | cuda
    compute = os.getenv("WHISPER_COMPUTE_TYPE", "auto")      # auto | int8 | float16 | ...
    threads = int(os.getenv("WHISPER_THREADS") or 0) or available_cpus()
    key = (model_name, device, compute, threads)
    if key not in _MODELS:
        try:
            _MODELS[key] = WhisperModel(model_name, device=device, compute_type=compute, cpu_threads=threads)
        except Exception as e:  # noqa: BLE001  (e.g. a GPU without the right drivers)
            if device == "cpu":
                raise
            print(f"Couldn't use the GPU ({e}); using the processor.")
            _MODELS[key] = WhisperModel(model_name, device="cpu", compute_type="auto", cpu_threads=threads)
    return _MODELS[key]


def detect_language(model, audio, samples=8, window_s=30):
    """Vote over short clips spread across the whole video.

    Whisper's own guess only listens to the start, and noise (cars, music) there can make it pick
    the wrong language (an English vlog came out as Welsh in testing).
    """
    from collections import defaultdict

    win = window_s * SAMPLE_RATE
    if len(audio) <= win * 2:
        starts = [0]
    else:
        starts = [int((k + 0.5) / samples * len(audio)) - win // 2 for k in range(samples)]
    votes = defaultdict(float)
    for st in starts:
        piece = audio[max(0, st):max(0, st) + win]
        try:
            _, _, probs = model.detect_language(piece, vad_filter=True, language_detection_segments=1)
        except Exception:  # noqa: BLE001  (e.g. a clip with no speech at all)
            continue
        for lang, prob in probs[:5]:
            votes[lang] += prob
    return max(votes, key=votes.get) if votes else None


def sentence_segments(words, max_len=12.0, max_gap=0.8):
    """Rebuild short, sentence-sized lines from word timings (what Gemini reads to pick moments)."""
    segs, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        ends_sentence = w["w"][-1:] in ".?!" and cur[-1]["e"] - cur[0]["s"] >= 2.0
        pause = nxt is not None and nxt["s"] - w["e"] >= max_gap
        too_long = cur[-1]["e"] - cur[0]["s"] >= max_len
        if nxt is None or ends_sentence or pause or too_long:
            segs.append({"s": cur[0]["s"], "e": cur[-1]["e"], "text": " ".join(x["w"] for x in cur)})
            cur = []
    return segs


def transcribe(video_path, out_json, progress=lambda pct, msg: None):
    """Word-level transcript. Cached in out_json so re-runs are instant."""
    out_json = Path(out_json)
    if out_json.exists():
        return json.loads(out_json.read_text(encoding="utf-8"))
    with _LOCKS_GUARD:
        lock = _LOCKS.setdefault(str(out_json), threading.Lock())
    with lock:
        if out_json.exists():
            return json.loads(out_json.read_text(encoding="utf-8"))
        return _transcribe(video_path, out_json, progress)


def _partial_path(out_json):
    return out_json.with_name(out_json.stem + ".partial.json")


def _read_partial(out_json, total):
    """What an earlier, stopped run heard: {"upto", "words", "language"}, or nothing (none, or of another length)."""
    try:
        d = json.loads(_partial_path(out_json).read_text(encoding="utf-8"))
        if abs(float(d["total"]) - total) < 1 and isinstance(d["words"], list):
            return d
    except (OSError, ValueError, KeyError, TypeError):
        pass
    return {"upto": 0.0, "words": [], "language": None}


def _save_partial(out_json, total, upto, words, language):
    try:
        tmp = _partial_path(out_json).with_suffix(".tmp")
        tmp.write_text(json.dumps({"total": total, "upto": upto, "words": words, "language": language},
                                  ensure_ascii=False), encoding="utf-8")
        tmp.replace(_partial_path(out_json))
    except OSError as e:  # (the vlog was stopped and its folder removed)
        print(f"Couldn't save the words so far: {e}")


def _transcribe(video_path, out_json, progress):
    model_name = os.getenv("WHISPER_MODEL", "small")
    progress(0, "Extracting the audio")
    audio = load_audio(video_path)
    total = len(audio) / SAMPLE_RATE
    before = _read_partial(out_json, total)
    upto = float(before["upto"])
    done_pct = min(99, upto / max(total, 1) * 100)

    started = time.time()
    language = (os.getenv("WHISPER_LANGUAGE") or "en").strip().lower()
    language = None if language == "auto" else language
    language = language or before.get("language")
    words, engine, info = None, None, None
    state = {"upto": upto, "words": list(before["words"])}
    save = lambda: _save_partial(out_json, total, state["upto"], state["words"], language)  # noqa: E731

    def tick(pct, msg):  # progress raising (Pause / Stop) is _Halted, never taken for the service failing
        try:
            progress(pct, msg)
        except Exception as e:  # noqa: BLE001
            raise _Halted(e) from e

    # A speech-to-text service (pipeline/transcribe_hosted.py, TRANSCRIBE_PROVIDER) when one is set up; if it fails,
    # the speech model here carries on from the last piece it fully heard.
    hosted = transcribe_hosted.provider()
    if hosted and total - upto >= 0.5:
        progress(done_pct, f"Transcribed {fmt_mmss(upto)} of {fmt_mmss(total)}" if upto else "Listening to the video")
        try:
            words = transcribe_hosted.transcribe_words(hosted, audio[int(upto * SAMPLE_RATE):], upto, total, language,
                                                       tick, state, save)
            engine = f"{hosted}:{transcribe_hosted.model_of(hosted)}"
        except _Halted as h:
            save()
            raise h.why from None
        except Exception as e:  # noqa: BLE001
            print(f"{transcribe_hosted.PROVIDERS[hosted]['name']} couldn't transcribe ({e}); "
                  "using the speech model on this server.")
            upto, before = state["upto"], {"words": list(state["words"])}
            done_pct = min(99, upto / max(total, 1) * 100)

    if words is None:
        progress(done_pct, f"Loading speech model ({model_name})")
        model = whisper_model(model_name)
        if not language and not model_name.endswith(".en"):
            progress(done_pct, "Working out the language")
            language = detect_language(model, audio)
        progress(done_pct, f"Transcribed {fmt_mmss(upto)} of {fmt_mmss(total)}" if upto else "Listening to the video")
    audio = audio[int(upto * SAMPLE_RATE):]  # what's left; its times are moved back by upto (_collect_words)
    batch = int(os.getenv("WHISPER_BATCH_SIZE", "8") or 0)

    def collect(segments):
        state.update(upto=upto, words=list(before["words"]))
        return _collect_words(segments, total, progress, upto, state, save)

    try:
        if words is not None:
            pass  # (the service heard it all)
        elif len(audio) < SAMPLE_RATE // 2:  # nothing left to listen to
            words, engine = state["words"], f"faster-whisper:{model_name}"
        if words is None and batch > 0:
            try:
                from faster_whisper import BatchedInferencePipeline
                segments, info = BatchedInferencePipeline(model).transcribe(
                    audio, word_timestamps=True, batch_size=batch, language=language)
                words = collect(segments)
                engine = f"faster-whisper:{model_name}:batched{batch}"
            except _Halted:
                raise
            except Exception as e:  # noqa: BLE001
                print(f"Batched transcription failed ({e}); trying the one-at-a-time way.")
                words = None
        if words is None:
            segments, info = model.transcribe(audio, word_timestamps=True, vad_filter=True, language=language)
            words = collect(segments)
            engine = f"faster-whisper:{model_name}"
    except _Halted as h:
        _save_partial(out_json, total, state["upto"], state["words"], language)
        raise h.why from None

    words.sort(key=lambda w: w["s"])
    words = drop_repeats(words)
    for w in words:  # a stuck letter ("sooooooo", "hmmmmmmm") is cut to two
        w["w"] = re.sub(r"(.)\1{3,}", r"\1\1", w["w"])
    print(f"Transcribed {fmt_mmss(total)} with {engine} in {time.time() - started:.0f}s.")
    data = {"duration": total, "language": language or (info.language if info else "en"),
            "segments": sentence_segments(words), "words": words, "engine": engine}
    out_json.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    _partial_path(out_json).unlink(missing_ok=True)
    return data


def _collect_words(segments, total, progress, base, state, save):
    """Adds each segment's words to state["words"] (times moved on by base: what an earlier run already heard), keeping
    state["upto"] at the last one. progress raising becomes _Halted, so it isn't taken for the speech engine failing."""
    saved_at = time.time()
    for s in segments:
        for w in s.words or []:
            t = w.word.strip()
            if t:
                state["words"].append({"w": t, "s": round(w.start + base, 2), "e": round(w.end + base, 2)})
        end = s.end + base
        state["upto"] = max(state["upto"], end)
        if time.time() - saved_at > SAVE_EVERY:
            save()
            saved_at = time.time()
        try:
            progress(min(99, end / max(total, 1) * 100), f"Transcribed {fmt_mmss(end)} of {fmt_mmss(total)}")
        except Exception as e:  # noqa: BLE001
            raise _Halted(e) from e
    return state["words"]


def drop_repeats(words, most=2):
    """Whisper sometimes gets stuck and repeats a phrase over a quiet or noisy stretch ("It's snowing
    everywhere" 40 times, "तीवा तीवा तीवा..."). Any phrase of 1-8 words said more than `most` times in a
    row is kept only `most` times."""
    key = lambda w: "".join(c for c in w["w"].lower() if c.isalnum())  # noqa: E731
    out, i = [], 0
    while i < len(words):
        best = None
        for n in range(1, 9):
            phrase = [key(w) for w in words[i:i + n]]
            if len(phrase) < n or not any(phrase):
                break
            reps = 1
            while [key(w) for w in words[i + reps * n:i + (reps + 1) * n]] == phrase:
                reps += 1
            if reps > most and (best is None or reps * n > best[0] * best[1]):
                best = (reps, n)
        if best:
            reps, n = best
            out += words[i:i + most * n]
            i += reps * n
        else:
            out.append(words[i])
            i += 1
    return out
