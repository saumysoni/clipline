#!/usr/bin/env bash
# Renders the daily Story images: out/images/pitcrew-day<N>.png. Usage: npm run render:images -- 1 2   (none = all 7)
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/sync-css.mjs
node scripts/check-contrast.mjs > /dev/null || { echo "A theme's text contrast is too low: node scripts/check-contrast.mjs"; exit 1; }
mkdir -p out/images
DAYS=("$@"); [ ${#DAYS[@]} -eq 0 ] && DAYS=(1 2 3 4 5 6 7)
for d in "${DAYS[@]}"; do
  ./node_modules/.bin/remotion still src/index.ts "Image$d" "out/images/pitcrew-day$d.png" --log=error
  echo "out/images/pitcrew-day$d.png"
done
