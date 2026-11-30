// 04 Edit: the editor. AI Edit cuts the filler words and long pauses, Captions switches to the Pop preset, Reframe
// switches to Split, then Save.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/Device";
import { EditorPage, EdTool } from "../screens/Editor";
import { Shell } from "../screens/Shell";
import { eased, lin, useSceneTime } from "../time";

const DESIGN = 10;
const FILLERS = 1.9; // "Remove filler words" pressed
const TO_CAPS = 3.4, POP = 4.6;
const TO_RF = 5.9, SPLIT = 7.0;
const SAVE = 8.3, SAVED = 9.2;

const SAID: [string, string][] = [
  ["the whole trip", "trip"],
  ["flights included", "flights"],
  ["cost us $2,000", "$2,000"],
  ["for two days", "two"],
  ["worth it?", "worth"],
];

export const EditScene: React.FC = () => {
  const { t, fps } = useSceneTime(DESIGN);
  const tool: EdTool = t >= TO_RF ? "reframe" : t >= TO_CAPS ? "captions" : "ai";
  const cut = eased(t, FILLERS, FILLERS + 0.8);
  const changes = t >= SAVED ? 0 : (t >= FILLERS ? 1 : 0) + (t >= POP ? 1 : 0) + (t >= SPLIT ? 1 : 0);
  const saving = t >= SAVE && t < SAVED;
  const said = SAID[Math.floor(t / 0.7) % SAID.length];
  return (
    <AbsoluteFill>
      <Device
        kind="laptop"
        t={t}
        fps={fps}
        appClass="ed-on"
        shots={[
          { t: 0, z: 1 },
          { t: 0.8, at: "panel", z: 1.85, ay: 0.38 },
          { t: TO_CAPS - 0.3, x: 980, y: 330, z: 1.45, dur: 0.9 },
          { t: TO_RF - 0.2, x: 1000, y: 330, z: 1.45 },
          { t: SAVE - 0.6, at: "bar", z: 1.7, ax: 0.35 },
          { t: SAVED + 0.1, z: 1.1, dur: 0.7 },
        ]}
        cursor={[
          { t: 1.1, at: "fillers", ax: 0.3 },
          { t: 1.4, at: "fillers", ax: 0.35, click: true, dur: 0.5 },
          { t: TO_CAPS - 0.7, at: "tool-captions", ax: 0.3, click: true },
          { t: POP - 0.6, at: "pre-pop", click: true },
          { t: TO_RF - 0.6, at: "tool-reframe", ax: 0.3, click: true },
          { t: SPLIT - 0.6, at: "rf-split", click: true },
          { t: SAVE - 0.6, at: "save", click: true },
        ]}
        cursorHideAt={SAVED + 0.2}
      >
        <Shell>
          <EditorPage
            t={t}
            tool={tool}
            cut={cut}
            look={t >= POP ? "pop" : "bold"}
            split={eased(t, SPLIT, SPLIT + 0.5)}
            layout={t >= SPLIT ? "split" : "fill"}
            words={said}
            changes={changes}
            state={t >= SAVED ? "Saved" : saving ? "Making the new version…" : changes ? "Not saved" : "Saved"}
            ring={saving ? lin(t, SAVE, SAVED) * 100 : null}
          />
        </Shell>
      </Device>
    </AbsoluteFill>
  );
};
