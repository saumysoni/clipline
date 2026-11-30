"""Makes the Stories' voices: src/stories/stories.json -> OpenAI text-to-speech (the day's voice, the shared tone)
-> a little faster (speedUp, pitch kept) -> -13 LUFS -> public/stories/voice-day<N>.m4a, then times every line with
Pit Crew's own speech model and writes src/stories/timings.json (what the video is laid out from).

Run from demo-video/ with the app's Python (it has openai, python-dotenv, faster-whisper):
    ../.venv/bin/python scripts/make-voices.py 1        (days: 1 2 3 ...; none = every day in stories.json)
    ... make-voices.py 3 --again                          (redo the sound from the take already made, no new take)
Only the script's words are sent to OpenAI; the key is read from ../.env and never printed.
"""
import difflib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent  # demo-video/
APP = HERE.parent  # the Pit Crew app (for the speech model)
sys.path.insert(0, str(APP))

from dotenv import dotenv_values  # noqa: E402
from openai import OpenAI  # noqa: E402

STORIES = HERE / "src" / "stories" / "stories.json"
TIMINGS = HERE / "src" / "stories" / "timings.json"
OUT = HERE / "public" / "stories"
MAX_SECONDS = 27.0  # the voice must leave the end card a moment inside 30 s


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *args], check=True)


def loudness(path):
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", str(path), "-af", "loudnorm=print_format=summary", "-f", "null", "-"],
                       capture_output=True, text=True)
    i = re.search(r"Input Integrated:\s*(-?[\d.]+)", r.stderr)
    p = re.search(r"Input True Peak:\s*(-?[\d.]+)", r.stderr)
    return float(i.group(1)), float(p.group(1))


def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                                capture_output=True, text=True).stdout)


plain = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())  # noqa: E731


def align(script_words, heard):
    """Each script word's (start, end) from the speech model's words (which mishear names like "Pit Crew")."""
    a, b = [plain(w) for w in script_words], [plain(w["w"]) for w in heard]
    times = [None] * len(a)
    for m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(m.size):
            times[m.a + k] = (heard[m.b + k]["s"], heard[m.b + k]["e"])
    known = [i for i, t in enumerate(times) if t]
    for i, t in enumerate(times):  # words it didn't match: between their neighbours
        if t:
            continue
        before = max((k for k in known if k < i), default=None)
        after = min((k for k in known if k > i), default=None)
        s = times[before][1] if before is not None else 0.0
        e = times[after][0] if after is not None else s + 0.3
        n = (after if after is not None else len(a)) - (before if before is not None else -1)
        pos = i - (before if before is not None else -1)
        times[i] = (s + (e - s) * (pos - 1) / n, s + (e - s) * pos / n)
    return times


def make(day, cfg, client):
    from pipeline.transcribe import transcribe
    lines = [ln[0] for sc in day["scenes"] for ln in sc["lines"]]
    text = " ".join(lines)
    OUT.mkdir(parents=True, exist_ok=True)
    final = OUT / f"voice-day{day['day']}.m4a"
    speed = cfg["speedUp"][day["voice"]] if isinstance(cfg["speedUp"], dict) else cfg["speedUp"]
    raw = OUT / f"raw-day{day['day']}.mp3"  # OpenAI's take, kept so the sound can be redone without a new take
    if "--again" not in sys.argv or not raw.exists():
        r = client.audio.speech.create(model="gpt-4o-mini-tts", voice=day["voice"], input=text,
                                       instructions=cfg["tone"], response_format="mp3")
        raw.write_bytes(r.content)
    with tempfile.TemporaryDirectory() as tmp:
        first = Path(tmp) / "first.wav"
        ffmpeg("-i", str(raw), "-af", f"atempo={speed},highpass=f=70,"
               "acompressor=threshold=-22dB:ratio=2.5:attack=5:release=100:makeup=3,loudnorm=I=-13:TP=-1.5:LRA=7,aresample=48000",
               str(first))
        # loudnorm can land short of -13 when the peaks hold it back: top it up, with a limiter so nothing clips
        lufs, _ = loudness(first)
        gain = max(0.0, -13.0 - lufs)
        ffmpeg("-i", str(first), "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false", "-c:a", "aac", "-b:a", "192k", str(final))
        heard = transcribe(str(final), str(Path(tmp) / "words.json"))["words"]
    words = text.split()
    times = align(words, heard)
    starts, k = [], 0
    for ln in lines:
        n = len(ln.split())
        starts.append([round(times[k][0], 2), round(times[k + n - 1][1], 2)])
        k += n
    secs = duration(final)
    lufs, peak = loudness(final)
    data = json.loads(TIMINGS.read_text()) if TIMINGS.exists() else {}
    data[str(day["day"])] = {"voice": day["voice"], "seconds": round(secs, 2), "lines": starts}
    TIMINGS.write_text(json.dumps(data, indent=1) + "\n")
    flag = "  TOO LONG: shorten the script" if starts[-1][1] > MAX_SECONDS else ""
    print(f"day {day['day']}: {final.name} {secs:.1f} s, last word ends {starts[-1][1]:.1f} s, {lufs} LUFS, peak {peak} dB{flag}")


def main():
    cfg = json.loads(STORIES.read_text())
    want = {int(x) for x in sys.argv[1:] if x.isdigit()}
    client = OpenAI(api_key=dotenv_values(APP / ".env").get("OPENAI_API_KEY"))
    for day in cfg["days"]:
        if not want or day["day"] in want:
            make(day, cfg, client)


if __name__ == "__main__":
    main()
