"""Makes the 60 s demo's voice from your recordings and times its captions.

    ../.venv/bin/python scripts/make-demo-voice.py [opening recording]     (default "public/Starting 2.m4a")

1. The opening (your new first lines) + the rest of voiceover_with_ending.m4a from "Just drop in…" on.
2. Long pauses shortened (MAX_GAP; a little longer between scenes), and the phrases in CUT left out.
3. The rest gets the same sound as scripts/voice.sh (rumble cut, levelling, clarity at 3 kHz); the opening (recorded
   with Studio Voice) only its level. Both SPEED faster (pitch kept), both at -13 LUFS -> public/voiceover-demo.m4a.
4. Every caption line in src/script.ts found in it with Pit Crew's own speech model -> src/demo-timings.json, which
   script.ts lays the scenes out from.
Nothing leaves this computer.
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent  # demo-video/
PUBLIC = HERE / "public"
REST = PUBLIC / "voiceover_with_ending.m4a"
OUT = PUBLIC / "voiceover-demo.m4a"
TIMINGS = HERE / "src" / "demo-timings.json"
SCRIPT = HERE / "src" / "script.ts"

SPEED = 1.04  # 4 % faster, pitch kept
MAX_GAP = 0.25  # seconds of quiet kept inside a sentence
SCENE_GAP = 0.38  # ...and between sentences (after . ? !)
REST_FROM = "just drop in"  # where the rest of the old recording is picked up
CUT = ["and you can tweak the hashtags yourself", "if you want more control"]
END_HOLD = 1.0
OPENING_END = 15.8  # "Starting 2.m4a": the last "m" of "them" crackles after this (Studio Voice): faded out before it
OPENING_FADE = 0.25  # ...over this long
OPENING_GAP = 0.7  # quiet (music only) between the opening and "Just drop in…"  # the end card stays this long after the last word
LEAD = 0.3  # a scene starts this long before its first word
CHAIN = ("highpass=f=80,acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=4,"
         "equalizer=f=3000:t=q:w=1.2:g=3,equalizer=f=200:t=q:w=1:g=-1.5,"
         f"atempo={SPEED},loudnorm=I=-13:TP=-1.5:LRA=7,aresample=48000")

_model = None


def words_of(path):
    """[(start, end, word)] from the app's speech model (audio decoded by FFmpeg: CLAUDE.md gotcha 1)."""
    global _model
    from faster_whisper import WhisperModel
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    if _model is None:
        _model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = _model.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True, language="en",
                                initial_prompt="Pit Crew, Shorts and Reels, hashtags, ums, reframe.")
    return [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]


def norm(w):
    return re.sub(r"[^a-z0-9$]", "", w.lower().replace("&", "and"))


def find(words, phrase, after=0, within=None, need=0.6):
    """Index of the first word of `phrase` (fuzzy), at or after word `after`."""
    target = [norm(x) for x in phrase.split()]
    best, best_score, at = 0.0, 0.0, None
    last = len(words) - len(target) + 1
    for i in range(after, min(last, after + within) if within else last):
        got = [norm(w[2]) for w in words[i:i + len(target)]]
        r = difflib.SequenceMatcher(None, got, target).ratio()
        # a tie goes to the place that starts on the phrase's first word (not the end of the line before it)
        score = r + (0.01 if got[0] == target[0] else 0)
        if score > best_score:
            best_score, best, at = score, r, i
    return at if best >= need else None


def pieces(words, start_i, end_t, cuts):
    """Spans to keep: words from start_i on, without the cut phrases, gaps shortened."""
    drop = set()
    for phrase in cuts:
        i = find(words, phrase, start_i)
        if i is None:
            print(f"  (not found, kept: {phrase!r})")
            continue
        drop.update(range(i, i + len(phrase.split())))
    keep = [w for k, w in enumerate(words) if k >= start_i and k not in drop]
    spans = []
    for k, (a, b, w) in enumerate(keep):
        a = max(0.0, a - 0.06)
        if spans:
            prev_word = keep[k - 1][2]
            gap = SCENE_GAP if re.search(r"[.?!]$", prev_word) else MAX_GAP
            pa, pb = spans[-1]
            if a - pb <= gap:  # close enough: one span
                spans[-1] = (pa, max(pb, b))
                continue
            spans[-1] = (pa, pb + gap / 2)  # keep half the gap at each side
            a = a - gap / 2
        spans.append((a, b))
    spans[-1] = (spans[-1][0], min(end_t, spans[-1][1] + 0.25))
    return spans


def join(src, spans, chain, out, tail=0.005):
    """The spans of one recording (5 ms fades; the last one fades over `tail`), joined, then `chain`, as 48 kHz mono WAV."""
    fil, labels = [], []
    for n, (a, b) in enumerate(spans):
        fade = tail if n == len(spans) - 1 else 0.005
        fil.append(f"[0:a]aresample=48000,pan=mono|c0=c0,atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,"
                   f"afade=t=in:d=0.005,afade=t=out:st={max(0, b - a - fade):.3f}:d={fade}[p{n}]")
        labels.append(f"[p{n}]")
    fil.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1,{chain}[out]")
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(src), "-filter_complex", ";".join(fil),
                    "-map", "[out]", str(out)], check=True)


def sound_spans(path, quiet_db=-45, keep=0.3):
    """Spans of a clean recording with every pause over `keep` s shortened to `keep` (half each side), the quiet
    before the first word to 0.05 s, the end kept to the end of the file."""
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", str(path), "-af", f"silencedetect=noise={quiet_db}dB:d={keep}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    end = duration(path)
    spans, at = [], 0.0
    for a, b in zip(starts, ends):
        if a <= 0.01:  # quiet before the first word
            at = max(0.0, b - 0.05)
            continue
        spans.append((at, a + keep / 2))
        at = b - keep / 2
    spans.append((at, end))
    return [(x, y) for x, y in spans if y - x > 0.02]


def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                                capture_output=True, text=True, check=True).stdout)


def level(src, out, target=-13.0):
    """Only the volume: a plain gain to `target` LUFS, a limiter keeping the peaks under -1.5 dB (no other change)."""
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", str(src), "-af", "loudnorm=print_format=summary", "-f", "null", "-"],
                       capture_output=True, text=True)
    lufs = float(re.search(r"Input Integrated:\s*(-?[\d.]+)", r.stderr).group(1))
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(src), "-af",
                    f"volume={target - lufs:.2f}dB,alimiter=limit=0.8:level=false", str(out)], check=True)
    print(f"  {src.name}: {lufs:.1f} LUFS -> {target}")


def build(opening):
    print("Reading the opening…")
    ow = words_of(opening)
    print("  " + " ".join(w[2] for w in ow))
    print("Reading the rest…")
    rw = words_of(REST)
    ri = find(rw, REST_FROM)
    if ri is None:
        sys.exit(f"Couldn't find {REST_FROM!r} in {REST.name}.")
    tmp = OUT.parent / "_demo_voice_tmp"
    tmp.mkdir(exist_ok=True)
    # The opening is already polished (Studio Voice): it only gets the speed-up and its level matched to the rest.
    # The rest (the old take) gets the full voice chain, as before.
    # the opening's pauses found from the sound (Studio Voice leaves clean quiet; the speech model's word times can
    # stretch over a pause), and everything kept to the end of its file (a take can stop while the last word fades)
    spans = sound_spans(opening)
    spans[-1] = (spans[-1][0], min(spans[-1][1], OPENING_END))
    join(opening, spans, f"atempo={SPEED}", tmp / "open.wav", tail=OPENING_FADE)
    join(REST, pieces(rw, ri, 1e9, CUT), CHAIN, tmp / "rest.wav")
    level(tmp / "open.wav", tmp / "open-level.wav")
    level(tmp / "rest.wav", tmp / "rest-level.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(tmp / "open-level.wav"), "-i", str(tmp / "rest-level.wav"),
                    "-filter_complex", f"anullsrc=r=48000:cl=mono,atrim=0:{OPENING_GAP:.3f}[g];[0:a][g][1:a]concat=n=3:v=0:a=1[out]",
                    "-map", "[out]", "-c:a", "aac", "-b:a", "192k", str(OUT)], check=True)
    for f in tmp.iterdir():
        f.unlink()
    tmp.rmdir()
    print(f"{OUT.relative_to(HERE)} made")


def caption_lines():
    """[(scene id, line text)] in order, from src/script.ts SCENES."""
    src = SCRIPT.read_text()
    src = src[src.index("export const SCENES"):src.index("export const END_CARD")]
    out, scene = [], None
    for m in re.finditer(r'id: "(\w+)"|text: "([^"]+)"', src):
        if m.group(1):
            scene = m.group(1)
        else:
            out.append((scene, m.group(2)))
    return out


def time_it():
    print("Timing the captions…")
    w = words_of(OUT)
    total_voice = w[-1][1]
    lines, at, i = {}, [], 0
    for scene, text in caption_lines():
        # the next line is close after the last one: a looser match there (the model mishears some words)
        k = find(w, " ".join(text.split()[:4]), i, within=12, need=0.5)
        if k is None:
            print(f"  not heard: {text!r}")
            continue
        lines[text] = round(w[k][0], 2)
        i = k + 1
    end_i = find(w, "that's pit crew", i)
    timing = {"lines": lines, "end": round(w[end_i][0] - LEAD, 2) if end_i is not None else round(total_voice - 4, 2),
              "voiceEndsAt": round(total_voice, 2), "total": round(total_voice + END_HOLD, 1)}
    TIMINGS.write_text(json.dumps(timing, indent=2) + "\n")
    print(f"{TIMINGS.relative_to(HERE)}: voice ends {total_voice:.1f} s, video {timing['total']} s")
    if timing["total"] > 60:
        print("  over a minute!")


if __name__ == "__main__":
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else PUBLIC / "Starting 2.m4a")
    time_it()
