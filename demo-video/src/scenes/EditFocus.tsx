// The editor showing one tool, for the Stories: Captions (Day 3), AI Edit + Trim (Day 4) or Reframe (Day 5). Unlike
// the demo's scenes these run on real seconds, and each action happens on a "beat": the moment the voice starts the
// line about it (Story.tsx passes the scene's line starts). Without beats they're spread evenly over the scene.
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CursorStep, Device, Shot } from "../components/Device";
import { EditorPage, EdTool } from "../screens/Editor";
import { Shell } from "../screens/Shell";
import { eased, lin, typed, useSceneLength } from "../time";

export type Focus = "captions" | "ai" | "reframe";
// how many lines each focus expects (its beats)
export const FOCUS_LINES: Record<Focus, number> = { captions: 4, ai: 8, reframe: 5 };

const SAID: [string, string][] = [
  ["the whole trip", "trip"], ["flights included", "flights"], ["cost us $2,000", "$2,000"], ["for two days", "two"], ["worth it?", "worth"],
];

export const EditFocus: React.FC<{ focus: Focus; beats?: number[] }> = ({ focus, beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = useSceneLength() / fps;
  const t = frame / fps;
  const n = FOCUS_LINES[focus];
  const b = beats && beats.length >= n ? beats : Array.from({ length: n }, (_, i) => (i * len) / n);
  const said = SAID[Math.floor(t / 0.7) % SAID.length];
  const saveAt = Math.max(b[n - 1] + 1.2, len - 2.2);
  const savedAt = Math.min(len - 0.3, saveAt + 0.9);
  const saving = t >= saveAt && t < savedAt;
  const saved = t >= savedAt;

  let tool: EdTool = focus;
  let shots: Shot[] = [{ t: 0, z: 1 }];
  let cursor: CursorStep[] = [];
  const page: Partial<React.ComponentProps<typeof EditorPage>> = {};
  let changes = 0;
  let sfx: [number, string, number][] = []; // [seconds into the scene, file, volume]

  if (focus === "captions") {
    // beats: 0 pick a style (Bold, Clean or Pop) · 1 font, size, colours · 2 fix one word on the timeline · 3 see it at once
    const clean = b[0] + 0.9, pop = b[0] + 1.9, bigger = b[1] + 0.5, edit = b[2] + 0.5;
    shots = [{ t: 0, z: 1 }, { t: 0.4, x: 980, y: 330, z: 1.45 }, { t: b[2], at: "cap0", z: 2.3 }, { t: b[3], x: 980, y: 330, z: 1.45 }, { t: saveAt - 0.6, at: "bar", z: 1.7, ax: 0.35 }];
    cursor = [
      { t: clean - 0.7, at: "pre-clean", click: true }, { t: pop - 0.6, at: "pre-pop", click: true },
      { t: bigger - 0.6, at: "cap-size", ax: 0.62, click: true }, { t: edit - 0.6, at: "cap0", click: true },
      { t: saveAt - 0.6, at: "save", click: true },
    ];
    page.look = t >= pop ? "pop" : t >= clean ? "clean" : "bold";
    page.capScale = 1 + 0.18 * eased(t, bigger, bigger + 0.6);
    const fix = "SO THE WHOLE TRIP";
    page.capEdit = t >= edit && t < edit + 2.2 ? { line: 0, text: typed(fix, t, edit + 0.3, edit + 1.5) || "S" } : null;
    page.capFirst = t >= edit + 1.5 ? fix : "SO THE HOLE TRIP";
    changes = (t >= clean ? 1 : 0) + (t >= edit + 1.5 ? 1 : 0);
    sfx = [[clean, "sfx/pop.wav", 0.4], [pop, "sfx/pop.wav", 0.45], [edit + 1.5, "sfx/tick.wav", 0.4]];
  } else if (focus === "ai") {
    // beats: 0 ums / pauses · 1 AI Edit finds them · 2 filler words · 3 pauses · 4 a word from the transcript ·
    // 5 a different start or end? · 6 drag it on the timeline · 7 tighter in seconds
    const fill = b[2] + 0.6, pause = b[3] + 0.5, word = b[4] + 1.0, drag = b[6] + 0.3;
    shots = [{ t: 0, z: 1 }, { t: b[1], at: "panel", z: 1.85, ay: 0.38 }, { t: b[4], at: "transcript", z: 2.2 }, { t: b[5], at: "vrow", z: 1.9, ax: 0.85 }, { t: b[7], z: 1.1 }];
    cursor = [
      { t: fill - 0.6, at: "fillers", ax: 0.35, click: true }, { t: pause - 0.6, at: "tighten", ax: 0.35, click: true },
      { t: word - 0.6, at: "word0", click: true }, { t: drag - 0.6, at: "vend", ax: 0.98, click: true },
      { t: drag + 0.4, at: "vend", ax: 0.0, dur: 0.8 }, { t: saveAt - 0.6, at: "save", click: true },
    ];
    page.cut = eased(t, fill, fill + 0.6);
    page.cutPause = eased(t, pause, pause + 0.6);
    page.cutWord = eased(t, word, word + 0.4);
    page.trimEnd = eased(t, drag + 0.4, drag + 1.2);
    changes = (t >= fill ? 1 : 0) + (t >= pause ? 1 : 0) + (t >= word ? 1 : 0) + (t >= drag + 0.4 ? 1 : 0);
    sfx = [[fill, "sfx/snip.wav", 0.6], [pause, "sfx/snip.wav", 0.55], [word, "sfx/snip.wav", 0.5], [drag + 0.4, "sfx/whoosh-soft.wav", 0.3]];
  } else {
    // beats: 0 keeps the right thing in the shot · 1 Follow the speaker · 2 Auto layout · 3 Split · 4 drag it yourself
    const follow = b[1] + 0.5, auto = b[2] + 0.5, split = b[3] + 0.5, drag = b[4] + 0.6;
    shots = [{ t: 0, z: 1 }, { t: 0.4, x: 1000, y: 330, z: 1.45 }, { t: drag - 0.4, at: "player", z: 1.7 }, { t: saveAt - 0.6, at: "bar", z: 1.7, ax: 0.35 }];
    cursor = [
      { t: follow - 0.6, at: "rf-follow", click: true }, { t: auto - 0.6, at: "rf-auto", click: true },
      { t: split - 0.6, at: "rf-split", click: true }, { t: drag - 0.5, at: "player", ay: 0.3, click: true },
      { t: drag + 0.3, at: "player", ax: 0.85, ay: 0.3, dur: 0.9 }, { t: saveAt - 0.6, at: "save", click: true },
    ];
    let pan = 0, zoom = 1;
    if (t >= follow && t < auto) pan = 0.45 * Math.sin((t - follow) * 2.2) * lin(t, follow, follow + 0.4); // following someone moving
    if (t >= auto) { const shot = Math.floor((t - auto) / 0.9) % 3; pan = [-0.5, 0.35, 0][shot]; zoom = [1.1, 1.2, 1][shot]; } // a frame per shot
    if (t >= split) { pan = 0; zoom = 1; }
    if (t >= drag + 0.3) pan = 0.6 * eased(t, drag + 0.3, drag + 1.2); // the frame dragged by hand
    page.pan = pan;
    page.zoom = zoom;
    page.split = eased(t, split, split + 0.5);
    page.layout = t >= split ? "split" : "fill";
    page.rfOn = t >= split ? "" : t >= auto ? "auto" : t >= follow ? "follow" : "";
    changes = (t >= follow ? 1 : 0) + (t >= split ? 1 : 0) + (t >= drag + 0.3 ? 1 : 0);
    sfx = [[follow, "sfx/pop.wav", 0.4], [auto, "sfx/whoosh-soft.wav", 0.3], [split, "sfx/whoosh-up.wav", 0.4]];
  }
  changes = saved ? 0 : Math.min(changes, 3);
  sfx.push([savedAt, "sfx/chime-saved.wav", 0.4]);
  return (
    <AbsoluteFill>
      <Device kind="laptop" t={t} fps={fps} appClass="ed-on" shots={shots} cursor={cursor} cursorHideAt={savedAt + 0.3}>
        <Shell>
          <EditorPage
            t={t}
            tool={tool}
            cut={page.cut ?? 0}
            look={page.look ?? "bold"}
            split={page.split ?? 0}
            layout={page.layout ?? "fill"}
            words={said}
            changes={changes}
            state={saved ? "Saved" : saving ? "Making the new version…" : changes ? "Not saved" : "Saved"}
            ring={saving ? lin(t, saveAt, savedAt) * 100 : null}
            {...page}
          />
        </Shell>
      </Device>
      {sfx.map(([at, file, volume], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} layout="none" name={"sfx " + file}>
          <Html5Audio src={staticFile(file)} volume={volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
