#!/usr/bin/env bash
# Makes public/voiceover-normalized.m4a (what the video plays) from your recording: low rumble trimmed, loud and quiet
# words evened out, a little more clarity around 3 kHz, then brought to -13 LUFS (Reels / LinkedIn loudness).
# Usage: bash scripts/voice.sh [recording] [end seconds]   (end: stop the voice there, with a short fade, e.g. to cut
# off a take that runs into a half-finished word)
set -euo pipefail
cd "$(dirname "$0")/.."
IN="${1:-public/Voiceover.m4a}"
END="${2:-}"
CUT=""
if [ -n "$END" ]; then CUT="atrim=end=$END,afade=t=out:st=$(echo "$END - 0.06" | bc):d=0.06,"; fi
ffmpeg -nostdin -loglevel error -y -i "$IN" -af "${CUT}highpass=f=80,acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=4,equalizer=f=3000:t=q:w=1.2:g=3,equalizer=f=200:t=q:w=1:g=-1.5,loudnorm=I=-13:TP=-1.5:LRA=7,aresample=48000" \
  -c:a aac -b:a 192k public/voiceover-normalized.m4a
echo "public/voiceover-normalized.m4a made from $IN"
