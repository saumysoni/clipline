# Pit Crew demo video (Remotion)

A 60-second vertical demo (1080×1920, 30 fps) built from the app's real screens, plus the Instagram Stories
(`src/stories/`) and the daily Story images (`src/images/`, `npm run render:images`).

**Before making any content, read `../tests/Pit-Crew-Brand-Kit.pdf`** and follow its specs (colours, glow, logo, type,
voice, formats). The images follow it (`src/images/themes.ts`, `Poster.tsx`), and so do the Stories: `Story.tsx` puts
the day's theme (same as its image) in `src/kit.ts`, the shared pieces draw in the kit's colours when one is set, and
`.kit` in `src/local.css` recolours the app inside the device. The 60 s demo has no theme, so it keeps its old look. It lives apart from the app: nothing
here is served or deployed, and the app's files are only read.

```bash
cd demo-video
npm ci --ignore-scripts     # first time only
npm run studio              # preview in Remotion Studio (opens in the browser)
npm run render              # writes out/pitcrew-demo.mp4
```

- **Script, scene lengths, accent colour, end card:** `src/script.ts` (the only file to edit for wording / timing).
- **Voiceover / music:** drop `public/voiceover.mp4` (or .mp3 / .m4a / .wav; script in `VOICEOVER.md`) and / or `public/music.mp3`; they're used if present, skipped if
  not (music is lowered under the voiceover). To match captions to the voiceover, give lines an `at` in `script.ts`.
  **The demo's voice now** = `public/Starting 2.m4a` (the opening) + `voiceover_with_ending.m4a` from "Just drop in…":
  `../.venv/bin/python scripts/make-demo-voice.py [opening]` joins them (pauses shortened, two phrases cut, 4 % faster,
  the rest with the same sound as `voice.sh`, the Studio Voice opening only level-matched) into `public/voiceover-demo.m4a` and times every caption line into `src/demo-timings.json`,
  which `script.ts` lays the scenes out from. Run it after recording again, then `npm run render`.
- **Screens:** `src/screens/` rebuild the app's markup (same class names as `static/js/*.js`) with sample data from
  `src/sampleData.ts`; `npm run sync-css` copies `../static/css` into `src/app-css/` (scoped, screen-size rules turned
  into container rules so the phone frame gets the phone layout). Studio and render run it first.
- **Scenes:** `src/scenes/`, one per step; zooms and the cursor aim at elements marked `data-a="name"`.
