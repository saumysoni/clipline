// The whole video: background, then each scene from script.ts in order, with the step label, logo and captions on
// top, and the optional voiceover / music.
import React from "react";
import { AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "./fonts";
import "./app-css/app.css";
import "./local.css";
import { AUDIO, SCENES, SceneId, SFX } from "./script";
import { Background } from "./components/Background";
import { Captions, CornerLogo, StepLabel, TopShade } from "./components/Chrome";
import { ProblemScene } from "./scenes/ProblemScene";
import { BrandColours } from "./components/Thumb";
import { Kit, THEMES } from "./kit";
import { UploadScene } from "./scenes/UploadScene";
import { ClipsScene } from "./scenes/ClipsScene";
import { HookCheckScene } from "./scenes/HookCheckScene";
import { EditScene } from "./scenes/EditScene";
import { PublishScene } from "./scenes/PublishScene";
import { ResultsScene } from "./scenes/ResultsScene";
import { EndCard } from "./scenes/EndCard";
import { SceneLength, useSceneLength } from "./time";

// Where a scene starts in the video, in seconds.
const sceneStart = (id: SceneId) => {
  let t = 0;
  for (const s of SCENES) {
    if (s.id === id) return t;
    t += s.seconds;
  }
  return 0;
};

export type DemoProps = { voiceover: string; music: string }; // file names in public/, "" = none

const BODY: Record<SceneId, React.FC> = {
  hook: ProblemScene,
  upload: UploadScene,
  clips: ClipsScene,
  hookCheck: () => <HookCheckScene offsetY={140} />, // below the header, as in the Stories
  edit: EditScene,
  publish: PublishScene,
  results: ResultsScene,
  end: EndCard,
};

// In the brand kit (tests/Pit-Crew-Brand-Kit.pdf), dark theme; the header and captions clear of what Instagram and
// LinkedIn draw over a vertical video (like the Stories).
const THEME = THEMES.dark;
const SAFE_TOP = 270;
const CAPTIONS_BOTTOM = 400;

// A quick fade at each scene's edges, so cuts are soft.
const Fade: React.FC<{ children: React.ReactNode; first: boolean; last: boolean }> = ({ children, first, last }) => {
  const f = useCurrentFrame();
  const durationInFrames = useSceneLength();
  const o = Math.min(
    first ? 1 : interpolate(f, [0, 7], [0, 1], { extrapolateRight: "clamp" }),
    last ? 1 : interpolate(f, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp" }),
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const PitCrewDemo: React.FC<DemoProps> = ({ voiceover, music }) => {
  const { fps, durationInFrames } = useVideoConfig();
  let from = 0;
  const musicVol = voiceover ? AUDIO.musicUnderVoice : AUDIO.musicVolume;
  const fadeFrames = AUDIO.fadeOutSeconds * fps;
  return (
    <Kit.Provider value={THEME}>
    <BrandColours.Provider value>
    <AbsoluteFill className="kit" style={{ background: THEME.bg, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <Background />
      {SCENES.map((s, i) => {
        const len = Math.round(s.seconds * fps);
        const start = from;
        from += len;
        const Body = BODY[s.id];
        return (
          <Sequence key={s.id} from={start} durationInFrames={len} name={(s.step ? s.step + " " : "") + (s.label || s.id)}>
            <SceneLength.Provider value={len}>
            <Fade first={i === 0} last={i === SCENES.length - 1}>
              <Body />
              {s.id !== "end" && s.id !== "hook" && <TopShade below={SAFE_TOP + 190} />}
              {s.step && <StepLabel step={s.step} label={`${s.step} · ${s.label}`} top={SAFE_TOP + 2.5} />}
              {s.id !== "end" && s.id !== "hook" && <CornerLogo top={SAFE_TOP} />}
              <Captions scene={s} bottom={CAPTIONS_BOTTOM} />
            </Fade>
            </SceneLength.Provider>
          </Sequence>
        );
      })}
      {music && (
        <Html5Audio
          src={staticFile(music)}
          volume={(f) => {
            // under the voice, up a little once it's finished, faded in and out
            const end = voiceover ? AUDIO.voiceEndsAt * fps : durationInFrames;
            const lift = interpolate(f, [end, end + 0.5 * fps], [musicVol, voiceover ? AUDIO.musicAfterVoice : musicVol],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const fade = interpolate(f, [0, AUDIO.fadeInSeconds * fps, durationInFrames - fadeFrames, durationInFrames], [0, 1, 1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return lift * fade;
          }}
        />
      )}
      {SFX.filter((x) => x.only !== "story").map((x, i) => {
        const at = Math.max(0, Math.round((sceneStart(x.scene) + x.at) * fps));
        return (
          <Sequence key={i} from={at} durationInFrames={Math.max(1, durationInFrames - at)} name={"sfx " + x.file} layout="none">
            <Html5Audio src={staticFile(x.file)} volume={x.volume} />
          </Sequence>
        );
      })}
      {voiceover && <Html5Audio src={staticFile(voiceover)} />}
    </AbsoluteFill>
    </BrandColours.Provider>
    </Kit.Provider>
  );
};
