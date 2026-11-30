// One Instagram Story (30 s, one feature): the demo's scenes, laid out on the voice. Each scene starts just before its
// first line is said and each caption line on its first word (src/stories/timings.json, made with the voice by
// scripts/make-voices.py from src/stories/stories.json). Label, logo and captions stay clear of what Instagram draws
// over a Story (the top ~250 px and the reply box at the bottom).
import React from "react";
import { AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../fonts";
import "../app-css/app.css";
import "../local.css";
import { AUDIO, DESIGN_SECONDS, SCENES as DEMO_SCENES, SceneId, SceneScript, SFX_DESIGN as SFX } from "../script";
import { Background } from "../components/Background";
import { Captions, CornerLogo, StepLabel, TopShade } from "../components/Chrome";
import { HookIntro } from "../scenes/HookIntro";
import { UploadScene } from "../scenes/UploadScene";
import { ClipsScene } from "../scenes/ClipsScene";
import { HOOK_CHECK_DESIGN, HookCheckScene } from "../scenes/HookCheckScene";
import { EditFocus } from "../scenes/EditFocus";
import { EditScene } from "../scenes/EditScene";
import { PublishScene } from "../scenes/PublishScene";
import { ResultsScene } from "../scenes/ResultsScene";
import { EndCard } from "../scenes/EndCard";
import { SceneLength, useSceneLength } from "../time";
import { Kit, THEMES } from "../kit";
import { BrandColours } from "../components/Thumb";
import images from "../images/images.json";
import stories from "./stories.json";
import timingsFile from "./timings.json";

export const STORY_SECONDS = 30; // the most a Story runs
export const DAYS = 7;
const SAFE_TOP = 270; // below Instagram's progress bar and profile row
const CAPTIONS_BOTTOM = 400; // above the reply box
const LEAD = 0.3; // a scene starts this long before its first word

type Line = [string, string];
// a demo scene, or one of the editor cut to a single tool (src/scenes/EditFocus.tsx)
type StorySceneId = SceneId | "editCaptions" | "editAI" | "editReframe";
type StoryScene = { scene: StorySceneId; lines: Line[]; captions?: boolean };
export type StoryDay = { day: number; title: string; voice: string; musicStart: number; scenes: StoryScene[] };
type Timing = { voice: string; seconds: number; lines: [number, number][] };
const TIMINGS = timingsFile as unknown as Record<string, Timing>;
const CFG = stories as unknown as { days: StoryDay[]; endHold: number; contact: { instagram: string; email: string } };
export const STORY_DAYS = CFG.days;

// beats: when each of the scene's lines starts (seconds into the scene)
const BODY: Record<StorySceneId, React.FC<{ beats: number[]; seconds: number }>> = {
  hook: HookIntro, upload: UploadScene, clips: ClipsScene, edit: EditScene, publish: PublishScene, results: ResultsScene,
  hookCheck: ({ beats, seconds }) => <HookCheckScene cues={hookCues(beats, seconds)} offsetY={140} />,
  editCaptions: ({ beats }) => <EditFocus focus="captions" beats={beats} />,
  editAI: ({ beats }) => <EditFocus focus="ai" beats={beats} />,
  editReframe: ({ beats }) => <EditFocus focus="reframe" beats={beats} />,
  end: () => <EndCard aiVoice contact={CFG.contact} />,
};

// The hook check on the voice, when its lines are: 0 checked against what you said · 1 a number you never said ·
// 2 the example · 3 dropped · 4 what's left is true. Otherwise the demo's timing.
const hookCues = (beats: number[], seconds: number) => {
  if (beats.length < 5) return undefined;
  const d = (x: number) => (x / seconds) * HOOK_CHECK_DESIGN;
  return { scanA: d(beats[1]), scanB: d(beats[2]), bad: d(beats[2] + 0.4), gone: d(beats[3] + 0.1), good: d(beats[4] + 0.2) };
};

// When each line is said: from the voice's timings, or (no voice made yet) an estimate at about 2.9 words a second.
const lineTimes = (d: StoryDay): [number, number][] => {
  const t = TIMINGS[String(d.day)];
  const all = d.scenes.flatMap((s) => s.lines);
  if (t && t.lines.length === all.length) return t.lines;
  let at = 0.2;
  return all.map(([text]) => {
    const s = at;
    at += text.split(" ").length / 2.9 + 0.25;
    return [s, at - 0.25] as [number, number];
  });
};

// How long the Story is: the voice, then endHold seconds of the end card (never more than STORY_SECONDS).
export const storySeconds = (d: StoryDay) => {
  const times = lineTimes(d);
  return Math.min(STORY_SECONDS, Math.ceil((times[times.length - 1][1] + CFG.endHold) * 10) / 10);
};

// The scenes' starts and lengths, and each one's caption lines (times inside the scene).
export const layout = (d: StoryDay) => {
  const times = lineTimes(d);
  const total = storySeconds(d);
  let k = 0;
  const starts = d.scenes.map((s, i) => {
    const first = times[k][0];
    k += s.lines.length;
    return i === 0 ? 0 : Math.max(0, first - LEAD);
  });
  k = 0;
  return d.scenes.map((s, i) => {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : total;
    const script: SceneScript = {
      id: (s.scene.startsWith("edit") ? "edit" : s.scene) as SceneId, step: null, label: "", seconds: end - start,
      captions: s.captions === false ? [] : s.lines.map((ln, j) => ({ text: ln[0], highlight: ln[1], at: Math.max(0, times[k + j][0] - start - 0.05) })),
    };
    const beats = s.lines.map((_, j) => Math.max(0, times[k + j][0] - start));
    k += s.lines.length;
    return { ...s, start, seconds: end - start, script, beats };
  });
};

const Fade: React.FC<{ children: React.ReactNode; first: boolean; last: boolean }> = ({ children, first, last }) => {
  const f = useCurrentFrame();
  const len = useSceneLength();
  const o = Math.min(first ? 1 : interpolate(f, [0, 7], [0, 1], { extrapolateRight: "clamp" }),
    last ? 1 : interpolate(f, [len - 6, len], [1, 0], { extrapolateLeft: "clamp" }));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// the demo's scene lengths its sound effects were placed on
const demoSeconds = (id: StorySceneId) => (DESIGN_SECONDS as Record<string, number>)[id] ?? 1;

export const Story: React.FC<{ day: number }> = ({ day }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const d = STORY_DAYS.find((x) => x.day === day) ?? STORY_DAYS[0];
  const scenes = layout(d);
  const timing = TIMINGS[String(d.day)];
  const voiceEnd = timing ? timing.lines[timing.lines.length - 1][1] : STORY_SECONDS;
  const fadeFrames = AUDIO.fadeOutSeconds * fps;
  // the brand kit's look, light or dark like the same day's image (src/images/images.json)
  const th = THEMES[(images as unknown as { days: { day: number; theme: string }[] }).days.find((x) => x.day === d.day)?.theme ?? "dark"] ?? THEMES.dark;
  return (
    <Kit.Provider value={th}>
    <BrandColours.Provider value>
    <AbsoluteFill className="kit" style={{ background: th.bg, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <Background />
      {scenes.map((s, i) => {
        const from = Math.round(s.start * fps);
        const len = Math.round((s.start + s.seconds) * fps) - from;
        const Body = BODY[s.scene];
        return (
          <Sequence key={i} from={from} durationInFrames={len} name={s.scene}>
            <SceneLength.Provider value={len}>
              <Fade first={i === 0} last={i === scenes.length - 1}>
                <Body beats={s.beats} seconds={s.seconds} />
                {s.scene !== "end" && s.scene !== "hook" && <TopShade below={SAFE_TOP + 190} />}
                {s.scene !== "end" && <StepLabel step={`${d.day}/${DAYS}`} label={d.title} top={SAFE_TOP + 2.5} />}
                {s.scene !== "end" && <CornerLogo top={SAFE_TOP} />}
                <Captions scene={s.script} bottom={CAPTIONS_BOTTOM} />
              </Fade>
            </SceneLength.Provider>
          </Sequence>
        );
      })}
      {timing && <Html5Audio src={staticFile(`stories/voice-day${d.day}.m4a`)} />}
      <Html5Audio
        src={staticFile(AUDIO.music[0])}
        trimBefore={Math.round(d.musicStart * fps)}
        volume={(f) => {
          const lift = interpolate(f, [voiceEnd * fps, (voiceEnd + 0.5) * fps], [AUDIO.musicUnderVoice, AUDIO.musicAfterVoice],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const fade = interpolate(f, [0, AUDIO.fadeInSeconds * fps, durationInFrames - fadeFrames, durationInFrames], [0, 1, 1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return lift * fade;
        }}
      />
      {/* the demo's sound effects, at the same point of each scene (scaled to this scene's length) */}
      {scenes.flatMap((s) =>
        [...SFX.filter((x) => x.scene === s.scene && x.only !== "demo" && !(x.at < 0 && s.start === 0) && !(s.scene === "hookCheck" && x.at > 0)),
          // a scene change into a scene the demo doesn't have still gets its swoosh
          ...(s.start > 0 && !DEMO_SCENES.some((d) => d.id === s.scene) ? [{ scene: s.scene as SceneId, at: -0.15, file: "sfx/whoosh-soft.wav", volume: 0.22 }] : []),
          // the hook check on the voice: its sounds with its moments
          ...(s.scene === "hookCheck" && s.beats.length >= 5
            ? [{ scene: s.scene, at: s.beats[2] + 0.4, file: "sfx/error-soft.wav", volume: 0.5, abs: true }, { scene: s.scene, at: s.beats[4] + 0.2, file: "sfx/ding-success.wav", volume: 0.56, abs: true }]
            : s.scene === "hookCheck" ? SFX.filter((x) => x.scene === "hookCheck" && x.at > 0) : []),
        ].map((x, j) => {
          const at = s.start + (x.at < 0 || "abs" in x ? x.at : (x.at / demoSeconds(s.scene)) * s.seconds);
          const from = Math.max(0, Math.round(at * fps));
          return (
            <Sequence key={`${s.scene}-${j}`} from={from} durationInFrames={Math.max(1, durationInFrames - from)} layout="none" name={"sfx " + x.file}>
              <Html5Audio src={staticFile(x.file)} volume={x.volume} />
            </Sequence>
          );
        }),
      )}
    </AbsoluteFill>
    </BrandColours.Provider>
    </Kit.Provider>
  );
};
