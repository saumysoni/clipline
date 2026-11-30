# Pit Crew demo: voiceover script (60 s)

What the video says now, with each scene's time (from `src/demo-timings.json`; your voice is 4 % faster).

| Time | Scene | Say |
|---|---|---|
| 0:00 – 0:14.1 | 00 Opening (`public/Starting 2.m4a`) | **Hey, ever wondered where all the Shorts and Reels you scroll come from? Most started as one long video that someone cut up by hand: finding the good bits, cropping, captioning, posting. Hours of work. We built Pit Crew to do it for them.** |
| 0:14.1 – 0:21 | 01 Upload | **Just drop in your full video, and Pit Crew listens to every word to find the moments worth clipping.** |
| 0:21 – 26.3 | 02 Clips | **You get vertical Shorts already cut and captioned, each with a hook.** |
| 0:26.3 – 0:34.1 | 03 Hook check | **Every hook is checked against what you said, so if you never said a number, Pit Crew won't use it.** |
| 0:34.1 – 0:39.9 | 04 Edit | **Cut the ums and long pauses in one click, pick a caption style and reframe the shot.** |
| 0:39.9 – 0:48 | 05 Publish | **Upload the full video with title ideas, chapters, tags and a thumbnail, and schedule your Shorts to go out one a day.** |
| 0:48 – 0:54 | 06 Results | **Then you can see how each clip did in its first week, with YouTube and Instagram side by side.** |
| 0:54 – 0:59.8 | End card | **That's Pit Crew. Join the beta, and Game Mode is coming soon.** |

"…and you can tweak the hashtags yourself" and "If you want more control," are cut out of the old take (to stay
under a minute). The video plays `public/voiceover-demo.m4a`, made by `scripts/make-demo-voice.py` from
`public/Starting 2.m4a` + `public/voiceover_with_ending.m4a` (the old take from "Just drop in…": `voiceover_new.m4a` up
to "That's Pit Crew.", then `EndingPart.m4a`). It also times the captions, and `src/script.ts` lays the scenes out on
them, so after recording again: run it, then `npm run render`.

## Recording

- Record on the same phone and app as before and send the original file (AirDrop / Save to Files), not through a chat
  app: those shrink it to 16 kHz and it sounds muffled next to the rest.
- Easiest: play the video in Remotion Studio (`npm run studio`) with the sound off and read along with it.
- A new opening: save it as `public/Starting 2.m4a` (or pass its path to `make-demo-voice.py`). The captions for it are
  the first scene's `captions` in `src/script.ts`: change them to your words (one highlight each); the script finds each
  line in your take by its first few words.
