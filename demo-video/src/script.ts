// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// THE SCRIPT. Everything you'd change without touching the animation code lives here:
// the accent colour, how long each scene lasts, and every caption line (with its one highlighted word).
//
// All caption text below is PLACEHOLDER copy: replace it with your own script.
//
// - seconds: a scene's length. The whole video is the sum (3.4 + 6.8 + 8.6 + 8.2 + 9 + 9.2 + 7.4 + 7.4 = 60 s). Change one and
//   the video gets longer or shorter; the animations inside that scene stretch or squeeze to fit.
// - captions: shown one after another, each for an equal share of the scene. Give a line `at` (seconds from the
//   start of its scene) to start it at an exact moment instead, e.g. to match the voiceover.
// - highlight: the one word in the line drawn in the accent colour. It must appear in `text` (any case).
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

export const ACCENT = "#E8002D"; // Pit Crew red (the app's --primary). Used for highlights, step numbers, glows.

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
};

export type CaptionLine = { text: string; highlight: string; at?: number };

export type SceneId = "hook" | "upload" | "clips" | "hookCheck" | "edit" | "publish" | "results" | "end";

export type SceneScript = {
  id: SceneId;
  step: string | null; // "01" … shown top left with `label`; null = no step label (hook, end card)
  label: string;
  seconds: number;
  captions: CaptionLine[];
};

export const SCENES: SceneScript[] = [
  // Lengths and `at` times are matched to public/voiceover_new.m4a + EndingPart.m4a (each scene starts just before its
  // sentence).
  {
    id: "hook",
    step: null,
    label: "",
    seconds: 3.4,
    captions: [{ text: "One video can fill a week of Shorts.", highlight: "week", at: 0.1 }],
  },
  {
    id: "upload",
    step: "01",
    label: "Upload",
    seconds: 6.8,
    captions: [
      { text: "Just drop in your full video,", highlight: "full", at: 0.35 },
      { text: "and Pit Crew listens to every word", highlight: "every", at: 1.85 },
      { text: "to find the moments worth clipping.", highlight: "moments", at: 4.4 },
    ],
  },
  {
    id: "clips",
    step: "02",
    label: "Clips",
    seconds: 8.6,
    captions: [
      { text: "You get vertical Shorts", highlight: "vertical", at: 0.35 },
      { text: "already cut and captioned,", highlight: "captioned", at: 2.3 },
      { text: "each with a hook,", highlight: "hook", at: 4.25 },
      { text: "and you can tweak the hashtags yourself.", highlight: "hashtags", at: 5.25 },
    ],
  },
  {
    id: "hookCheck",
    step: "03",
    label: "Hook check",
    seconds: 8.2,
    captions: [
      { text: "Every hook is checked", highlight: "checked", at: 0.05 },
      { text: "against what you said,", highlight: "said", at: 1.6 },
      { text: "so if you never said a number,", highlight: "number", at: 4.35 },
      { text: "Pit Crew won't use it.", highlight: "won't", at: 6.7 },
    ],
  },
  {
    id: "edit",
    step: "04",
    label: "Edit",
    seconds: 9,
    captions: [
      { text: "If you want more control,", highlight: "control", at: 0.3 },
      { text: "cut the ums and long pauses in one click,", highlight: "ums", at: 2.05 },
      { text: "pick a caption style", highlight: "style", at: 5.4 },
      { text: "and reframe the shot.", highlight: "reframe", at: 6.48 },
    ],
  },
  {
    id: "publish",
    step: "05",
    label: "Publish",
    seconds: 9.2,
    captions: [
      { text: "Upload the full video", highlight: "full", at: 0.22 },
      { text: "with title ideas, chapters, tags and a thumbnail,", highlight: "chapters", at: 1.55 },
      { text: "and schedule your Shorts", highlight: "schedule", at: 5.35 },
      { text: "to go out one a day.", highlight: "one", at: 7.0 },
    ],
  },
  {
    id: "results",
    step: "06",
    label: "Results",
    seconds: 7.4,
    captions: [
      { text: "Then you can see how each clip did", highlight: "each", at: 0.34 },
      { text: "in its first week,", highlight: "week", at: 2.8 },
      { text: "with YouTube and Instagram side by side.", highlight: "side", at: 3.9 },
    ],
  },
  {
    // "That's Pit Crew. Join the beta, and Game Mode is coming soon." is on the card itself, so no captions here.
    id: "end",
    step: null,
    label: "",
    seconds: 7.4,
    captions: [],
  },
];

// The end card (placeholder text).
export const END_CARD = {
  headline: "Your long video, working all week.",
  highlight: "all week",
  cta: "Join the beta",
  url: "pitcrew.app",
  // a small "coming soon" line under the call to action; set to "" to leave it out
  soon: "Game Mode for gameplay videos",
  soonLabel: "Coming soon",
};

// Optional audio in demo-video/public/. Each is used only if the file is there; missing files are skipped.
export const AUDIO = {
  // the first of these found in public/ is used (only the sound of an .mp4 / .mov is used).
  // voiceover-normalized.m4a = voiceover_with_ending.m4a (voiceover_new.m4a up to "That's Pit Crew.", then EndingPart.m4a)
  // cleaned up and made louder (-13 LUFS) by scripts/voice.sh: run that again after recording again, or the old take
  // keeps playing.
  voiceover: ["voiceover-normalized.m4a", "voiceover_new.m4a", "voiceover.mp3", "voiceover.mp4", "voiceover.m4a", "voiceover.wav", "voiceover.mov",
    "Voiceover.mp3", "Voiceover.mp4", "Voiceover.m4a", "Voiceover.wav", "Voiceover.mov"],
  music: ["music-lofi.mp3", "music.mp3", "music.m4a", "music.wav"],
  musicVolume: 0.35, // music when there's no voiceover
  musicUnderVoice: 0.15, // music under the voice (about 15 dB below it)
  voiceEndsAt: 58.4, // seconds: after the last word the music comes up a little for the ending...
  musicAfterVoice: 0.25, // ...to this
  fadeInSeconds: 0.5,
  fadeOutSeconds: 1.5, // music fades out at the end
};

// Sound effects (files in public/sfx/). `at` = seconds into that scene; volume 0-1. Delete a line to leave one out.
// The ones that land while the voice speaks are a little louder (about 10 dB under the voice), the rest quieter.
export type Sfx = { scene: SceneId; at: number; file: string; volume: number };
const WHOOSH = 0.22; // the scene changes: quiet, so they don't get tiring
export const SFX: Sfx[] = [
  // a soft swoosh just before each scene comes in
  ...(["upload", "clips", "hookCheck", "edit", "publish", "results", "end"] as SceneId[]).map((scene) => ({
    scene, at: -0.15, file: "sfx/whoosh-soft.wav", volume: WHOOSH,
  })),
  { scene: "hook", at: 1.05, file: "sfx/whoosh-up.wav", volume: 0.42 }, // the long video splits into Shorts
  { scene: "upload", at: 1.55, file: "sfx/drop.wav", volume: 0.63 }, // the file lands
  ...[3.65, 4.33, 5.13, 5.87, 6.43].map((at) => ({ scene: "upload" as SceneId, at, file: "sfx/tick.wav", volume: 0.3 })), // stages done
  { scene: "clips", at: 0.25, file: "sfx/pop.wav", volume: 0.4 }, // the Shorts appear
  { scene: "clips", at: 6.45, file: "sfx/pop.wav", volume: 0.3 }, // a hashtag added
  { scene: "hookCheck", at: 2.7, file: "sfx/error-soft.wav", volume: 0.5 }, // "$5,000? Never said"
  { scene: "hookCheck", at: 4.5, file: "sfx/ding-success.wav", volume: 0.56 }, // "$2,000? Said at 12:41"
  { scene: "edit", at: 1.7, file: "sfx/snip.wav", volume: 0.63 }, // filler words cut
  { scene: "edit", at: 8.28, file: "sfx/chime-saved.wav", volume: 0.35 }, // Saved
  { scene: "publish", at: 7.5, file: "sfx/whoosh-up.wav", volume: 0.5 }, // uploaded, the Shorts line up
  { scene: "end", at: 0.15, file: "sfx/logo-hit.wav", volume: 0.5 }, // the logo lands
];

// ── helpers (no need to edit) ──
export const totalSeconds = () => SCENES.reduce((a, s) => a + s.seconds, 0);
export const sceneById = (id: SceneId) => SCENES.find((s) => s.id === id)!;
