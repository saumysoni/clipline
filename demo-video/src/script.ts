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

import timedFile from "./demo-timings.json";
const TIMED = timedFile as { lines: Record<string, number>; end?: number; voiceEndsAt?: number; total?: number };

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
    // the new opening (public/Starting.m4a for now): where Shorts & Reels come from, the work, why Pit Crew exists.
    // ProblemScene shows one idea per line, on the line's first word.
    captions: [
      { text: "Hey, ever wondered", highlight: "wondered", at: 0.5 },
      { text: "where all the Shorts & Reels you scroll come from?", highlight: "Shorts & Reels", at: 1.5 },
      { text: "Most started as one long video", highlight: "long", at: 4.8 },
      { text: "that someone cut up by hand.", highlight: "hand", at: 6.8 },
      { text: "Finding the good bits, cropping,", highlight: "good", at: 8.8 },
      { text: "captioning, posting.", highlight: "posting", at: 10.6 },
      { text: "Hours of work.", highlight: "Hours", at: 12.2 },
      { text: "We built Pit Crew to do it for them.", highlight: "Pit Crew", at: 13.5 },
    ],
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
      { text: "each with a hook.", highlight: "hook", at: 4.25 },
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
      { text: "Cut the ums and long pauses in one click,", highlight: "ums", at: 0.3 },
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

// Lay the scenes out on the voice (src/demo-timings.json, from scripts/make-demo-voice.py): each scene starts just
// before its first line, each caption on its first word; lines not found keep the numbers above.
export const DESIGN_SECONDS = Object.fromEntries(SCENES.map((s) => [s.id, s.seconds])) as Record<SceneId, number>;
{
  const LEAD = 0.3;
  const starts = SCENES.map((s, i) => {
    if (i === 0) return 0;
    if (s.id === "end") return TIMED.end;
    const first = s.captions[0] && TIMED.lines[s.captions[0].text];
    return first != null ? first - LEAD : undefined;
  });
  if (TIMED.total && starts.every((x) => x != null)) {
    SCENES.forEach((s, i) => {
      const start = starts[i]!;
      s.seconds = Math.round(((i + 1 < SCENES.length ? starts[i + 1]! : TIMED.total!) - start) * 100) / 100;
      s.captions.forEach((c) => { const at = TIMED.lines[c.text]; if (at != null) c.at = Math.max(0, at - start - 0.05); });
    });
  }
}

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
  // voiceover-demo.m4a = the opening + the rest of your recording, made by scripts/make-demo-voice.py
  // the first of these found in public/ is used (only the sound of an .mp4 / .mov is used).
  // voiceover-normalized.m4a = voiceover_with_ending.m4a (voiceover_new.m4a up to "That's Pit Crew.", then EndingPart.m4a)
  // cleaned up and made louder (-13 LUFS) by scripts/voice.sh: run that again after recording again, or the old take
  // keeps playing.
  voiceover: ["voiceover-demo.m4a", "voiceover-normalized.m4a", "voiceover_new.m4a", "voiceover.mp3", "voiceover.mp4", "voiceover.m4a", "voiceover.wav", "voiceover.mov",
    "Voiceover.mp3", "Voiceover.mp4", "Voiceover.m4a", "Voiceover.wav", "Voiceover.mov"],
  music: ["music-lofi.mp3", "music.mp3", "music.m4a", "music.wav"],
  musicVolume: 0.35, // music when there's no voiceover
  musicUnderVoice: 0.15, // music under the voice (about 15 dB below it)
  voiceEndsAt: TIMED.voiceEndsAt ?? 58.4, // seconds: after the last word the music comes up a little for the ending...
  musicAfterVoice: 0.25, // ...to this
  fadeInSeconds: 0.5,
  fadeOutSeconds: 1.5, // music fades out at the end
};

// Sound effects (files in public/sfx/). `at` = seconds into that scene; volume 0-1. Delete a line to leave one out.
// The ones that land while the voice speaks are a little louder (about 10 dB under the voice), the rest quieter.
export type Sfx = { scene: SceneId; at: number; file: string; volume: number; only?: "demo" | "story" };
const WHOOSH = 0.22; // the scene changes: quiet, so they don't get tiring
export const SFX_DESIGN: Sfx[] = [
  // a soft swoosh just before each scene comes in
  ...(["upload", "clips", "hookCheck", "edit", "publish", "results", "end"] as SceneId[]).map((scene) => ({
    scene, at: -0.15, file: "sfx/whoosh-soft.wav", volume: WHOOSH,
  })),
  { scene: "hook", at: 1.05, file: "sfx/whoosh-up.wav", volume: 0.42, only: "story" }, // the long video splits into Shorts (Stories' opening)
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

// The demo's opening (ProblemScene), on its lines: the long video comes in, cut by hand, the four jobs, the clock, the logo.
const HOOK_SFX = (): Sfx[] => {
  const b = SCENES[0].captions.map((c) => c.at ?? 0);
  const at = (x: number, file: string, volume: number): Sfx => ({ scene: "hook", at: x, file, volume, only: "demo" });
  return [
    at(b[2] - 0.1, "sfx/whoosh-soft.wav", 0.3),
    ...[0.35, 0.75, 1.15].map((d) => at(b[3] + d, "sfx/snip.wav", 0.45)),
    ...[0, 0.9].map((d) => at(b[4] + d, "sfx/pop.wav", 0.35)),
    ...[0, 0.6].map((d) => at(b[5] + d, "sfx/pop.wav", 0.35)),
    at(b[6] + 0.05, "sfx/tick.wav", 0.4),
    at(b[7] + 0.45, "sfx/logo-hit.wav", 0.45),
  ];
};

// Scene-relative times above were set on the design lengths: stretched to the voice's lengths.
export const SFX: Sfx[] = [
  ...SFX_DESIGN.map((x) => (x.at > 0 && x.only !== "story" ? { ...x, at: (x.at * SCENES.find((s) => s.id === x.scene)!.seconds) / DESIGN_SECONDS[x.scene] } : x)),
  ...HOOK_SFX(),
];

// ── helpers (no need to edit) ──
export const totalSeconds = () => SCENES.reduce((a, s) => a + s.seconds, 0);
export const sceneById = (id: SceneId) => SCENES.find((s) => s.id === id)!;
