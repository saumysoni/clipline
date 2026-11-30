# Pit Crew demo: voiceover script (60 s)

The recorded script, with each scene's time in the video.

| Time | Scene | Say |
|---|---|---|
| 0:00 – 0:03.4 | 00 Hook | **One video can fill a week of Shorts.** |
| 0:03.4 – 0:10.2 | 01 Upload | **Just drop in your full video, and Pit Crew listens to every word to find the moments worth clipping.** |
| 0:10.2 – 0:18.8 | 02 Clips | **You get vertical Shorts already cut and captioned, each with a hook, and you can tweak the hashtags yourself.** |
| 0:18.8 – 0:27 | 03 Hook check | **Every hook is checked against what you said, so if you never said a number, Pit Crew won't use it.** |
| 0:27 – 0:36 | 04 Edit | **If you want more control, cut the ums and long pauses in one click, pick a caption style and reframe the shot.** |
| 0:36 – 0:45.2 | 05 Publish | **Upload the full video with title ideas, chapters, tags and a thumbnail, and schedule your Shorts to go out one a day.** |
| 0:45.2 – 0:52.6 | 06 Results | **Then you can see how each clip did in its first week, with YouTube and Instagram side by side.** |
| 0:52.6 – 1:00 | End card | **That's Pit Crew. Join the beta, and Game Mode is coming soon.** |

The scene lengths in `src/script.ts` were set from the recorded take (`public/voiceover_new.m4a` up to "That's Pit Crew.", then `public/EndingPart.m4a` from 55.3 s, joined into
`public/voiceover_with_ending.m4a` with the ending's level matched): each scene starts
just before its sentence, and each caption line has an `at` for when it's said. `public/voiceover-normalized.m4a` is
that take cleaned up and made louder (-13 LUFS) by `bash scripts/voice.sh public/voiceover_with_ending.m4a`; it's the one the video uses, so run that
again after recording again.

## Recording

- Start talking right at 0:00 (trim any silence before the first word), and keep the whole take under 60 seconds.
- Easiest: play the video in Remotion Studio (`npm run studio`) with the sound off and read along with it.
- Save it as `demo-video/public/voiceover.mp4` (or .mp3 / .m4a / .wav). Only its sound is used. It's picked up
  automatically the next time you open Studio or render.
- If a scene needs more or less time for your read, change its `seconds` in `src/script.ts` (keep the total at 60).
- To have the on-screen captions match your words exactly, paste your lines into `captions` in `src/script.ts`
  (one highlighted word each), or give a line `at` (seconds into its scene) to start it with your voice.
