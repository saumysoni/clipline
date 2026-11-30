# Pit Crew demo video (Remotion)

A 60-second vertical demo (1080×1920, 30 fps) built from the app's real screens. It lives apart from the app: nothing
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
- **Screens:** `src/screens/` rebuild the app's markup (same class names as `static/js/*.js`) with sample data from
  `src/sampleData.ts`; `npm run sync-css` copies `../static/css` into `src/app-css/` (scoped, screen-size rules turned
  into container rules so the phone frame gets the phone layout). Studio and render run it first.
- **Scenes:** `src/scenes/`, one per step; zooms and the cursor aim at elements marked `data-a="name"`.
