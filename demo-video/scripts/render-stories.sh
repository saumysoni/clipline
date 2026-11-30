#!/usr/bin/env bash
# Renders the Instagram Stories: out/story-day<N>.mp4. Usage: npm run render:story -- 1 2 3   (none = all 7)
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/sync-css.mjs
DAYS=("$@"); [ ${#DAYS[@]} -eq 0 ] && DAYS=(1 2 3 4 5 6 7)
for d in "${DAYS[@]}"; do
  npx remotion render src/index.ts "Story$d" "out/story-day$d.mp4" --codec=h264 --crf=18 --log=error
  echo "out/story-day$d.mp4"
done
