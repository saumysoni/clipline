// A laptop or phone with a real Pit Crew screen inside, a camera that springs between "shots" (zoom-ins on the part
// of the UI that matters) and an optional mouse cursor.
//
// Positions are found by name: put data-a="name" on any element of the screen, then aim a shot or the cursor at
// { at: "name" }. They're measured from the real layout on every frame, so a shot follows the element even if the
// layout changes. Coordinates without a name (x, y) are the screen's own pixels (laptop 1440×900, phone 390×844).
import React, { useLayoutEffect, useRef, useState } from "react";
import { useKit } from "../kit";
import { mix, sp } from "../time";

export type Box = { x: number; y: number; w: number; h: number };
export type Anchors = Record<string, Box>;
type Point = { at?: string; x?: number; y?: number; ax?: number; ay?: number };
export type Shot = Point & { t: number; z: number; dur?: number };
export type CursorStep = Point & { t: number; click?: boolean; dur?: number };

type Geom = { logicalW: number; logicalH: number; k: number; sx: number; sy: number; boxW: number; boxH: number; cursor: number };
export const GEOM: Record<"laptop" | "phone", Geom> = {
  // screen shown 960 px wide (1440 × 2/3); lid 1000 wide, base 1060
  laptop: { logicalW: 1440, logicalH: 900, k: 2 / 3, sx: 50, sy: 26, boxW: 1060, boxH: 672, cursor: 30 },
  // screen shown 507 px wide (390 × 1.3)
  phone: { logicalW: 390, logicalH: 844, k: 1.3, sx: 14, sy: 14, boxW: 535, boxH: 1125, cursor: 22 },
};

const pointOf = (p: Point, a: Anchors, g: Geom) => {
  if (p.at) {
    const b = a[p.at];
    if (b) return { x: b.x + b.w * (p.ax ?? 0.5), y: b.y + b.h * (p.ay ?? 0.5) };
  }
  if (p.x != null && p.y != null) return { x: p.x, y: p.y };
  return { x: g.logicalW / 2, y: g.logicalH / 2 };
};

type Props = {
  kind: "laptop" | "phone";
  t: number;
  fps: number;
  shots?: Shot[];
  cursor?: CursorStep[];
  cursorHideAt?: number;
  enterAt?: number;
  stageY?: number;
  stageX?: number;
  appClass?: string; // extra class on the app box, e.g. "ed-on" (the editor hides the sidebar with it)
  theme?: "dark" | "light"; // the app's own dark or light look
  children: React.ReactNode | ((a: Anchors) => React.ReactNode);
};

export const Device: React.FC<Props> = ({ kind, t, fps, shots = [{ t: 0, z: 1 }], cursor, cursorHideAt, enterAt = 0, stageY = 880, stageX = 540, appClass, theme: themeProp, children }) => {
  const kit = useKit();
  const theme = themeProp ?? kit?.device ?? "dark"; // a Story in the kit: its day's light or dark
  const g = GEOM[kind];
  const screenRef = useRef<HTMLDivElement>(null);
  const [anchors, setAnchors] = useState<Anchors>({});
  const last = useRef<Anchors>({});
  const passes = useRef({ t: -1, n: 0 });

  useLayoutEffect(() => {
    const s = screenRef.current;
    if (!s) return;
    const sr = s.getBoundingClientRect();
    const scale = sr.width / g.logicalW;
    const next: Anchors = {};
    s.querySelectorAll<HTMLElement>("[data-a]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const q = (v: number) => Math.round(v);
      next[el.dataset.a!] = { x: q((r.left - sr.left) / scale), y: q((r.top - sr.top) / scale), w: q(r.width / scale), h: q(r.height / scale) };
    });
    // Only a real move counts (the camera's zoom shifts measurements by fractions of a pixel, which would
    // otherwise move the camera again, forever), and at most a few passes per frame.
    const prev = last.current;
    const moved = Object.keys(next).length !== Object.keys(prev).length || Object.entries(next).some(([k, b]) => {
      const o = prev[k];
      return !o || Math.abs(o.x - b.x) > 2 || Math.abs(o.y - b.y) > 2 || Math.abs(o.w - b.w) > 2 || Math.abs(o.h - b.h) > 2;
    });
    if (passes.current.t !== t) passes.current = { t, n: 0 };
    if (moved && passes.current.n < 4) { passes.current.n++; last.current = next; setAnchors(next); }
  });

  // camera: focus point (in the device box's pixels) and zoom, sprung from shot to shot
  const focusOf = (s: Shot) => {
    if (!s.at && s.x == null) return { x: g.boxW / 2, y: g.boxH / 2 };
    const p = pointOf(s, anchors, g);
    return { x: g.sx + p.x * g.k, y: g.sy + p.y * g.k };
  };
  let cam = { ...focusOf(shots[0]), lz: Math.log(shots[0].z) };
  for (let i = 1; i < shots.length; i++) {
    const p = sp(t, shots[i].t, fps, shots[i].dur ?? 1.0);
    if (p <= 0) break;
    const f = focusOf(shots[i]);
    cam = { x: mix(cam.x, f.x, p), y: mix(cam.y, f.y, p), lz: mix(cam.lz, Math.log(shots[i].z), p) };
  }
  const z = Math.exp(cam.lz);

  const enter = sp(t, enterAt, fps, 0.9);
  const content = typeof children === "function" ? children(anchors) : children;

  return (
    <div style={{ position: "absolute", left: stageX, top: stageY, opacity: Math.min(1, enter * 1.3) }}>
      <div
        style={{
          position: "absolute",
          width: g.boxW,
          height: g.boxH,
          transformOrigin: "0 0",
          transform: `translate(${-cam.x * z}px, ${-cam.y * z + (1 - enter) * 120}px) scale(${z * (0.92 + enter * 0.08)})`,
        }}
      >
        {kind === "laptop" ? <LaptopBody /> : <PhoneBody />}
        <div
          ref={screenRef}
          className="pc-screen"
          style={{
            position: "absolute",
            left: g.sx,
            top: g.sy,
            width: g.logicalW,
            height: g.logicalH,
            transform: `scale(${g.k})`,
            transformOrigin: "0 0",
            containerType: "size",
            overflow: "hidden",
            borderRadius: kind === "phone" ? 44 : 4,
          }}
        >
          <div className={"pc-app" + (appClass ? " " + appClass : "")} data-theme={theme} style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
            {content}
          </div>
          {cursor && <Cursor steps={cursor} t={t} fps={fps} anchors={anchors} g={g} hideAt={cursorHideAt} />}
        </div>
      </div>
    </div>
  );
};

const LaptopBody: React.FC = () => (
  <>
    <div
      style={{
        position: "absolute", left: 30, top: 0, width: 1000, height: 646, borderRadius: 26,
        background: "linear-gradient(180deg,#1d1d24,#121217)", border: "2px solid #2c2c36",
        boxShadow: "0 60px 120px -30px rgba(0,0,0,.9), inset 0 0 0 1px rgba(255,255,255,.04)",
      }}
    >
      <div style={{ position: "absolute", left: "50%", top: 9, width: 8, height: 8, marginLeft: -4, borderRadius: 8, background: "#2f3340" }} />
    </div>
    <div
      style={{
        position: "absolute", left: 0, top: 644, width: 1060, height: 22,
        borderRadius: "4px 4px 22px 22px",
        background: "linear-gradient(180deg,#3a3b45 0%,#23242c 45%,#15151b 100%)",
        boxShadow: "0 30px 50px -10px rgba(0,0,0,.8)",
      }}
    >
      <div style={{ position: "absolute", left: "50%", top: 0, width: 150, height: 8, marginLeft: -75, borderRadius: "0 0 10px 10px", background: "#17171d" }} />
    </div>
  </>
);

const PhoneBody: React.FC = () => (
  <>
    <div
      style={{
        position: "absolute", inset: 0, borderRadius: 74,
        background: "linear-gradient(160deg,#2a2b33,#0f0f14 40%,#1b1c22)",
        boxShadow: "0 60px 120px -30px rgba(0,0,0,.9), inset 0 0 0 2px #3a3b45",
      }}
    />
    <div style={{ position: "absolute", left: "50%", top: 30, width: 120, height: 34, marginLeft: -60, borderRadius: 20, background: "#000", zIndex: 5 }} />
  </>
);

const Cursor: React.FC<{ steps: CursorStep[]; t: number; fps: number; anchors: Anchors; g: Geom; hideAt?: number }> = ({ steps, t, fps, anchors, g, hideAt }) => {
  const first = pointOf(steps[0], anchors, g);
  let pos = { x: first.x + 160, y: first.y + 120 };
  let click = 0;
  steps.forEach((s, i) => {
    const p = sp(t, s.t, fps, s.dur ?? 0.6);
    const to = pointOf(s, anchors, g);
    if (p > 0) pos = { x: mix(pos.x, to.x, p), y: mix(pos.y, to.y, p) };
    if (s.click) {
      const ct = s.t + (s.dur ?? 0.6);
      const d = t - ct;
      if (d >= 0 && d < 0.45) click = Math.max(click, 1 - d / 0.45);
    }
    void i;
  });
  const vis = Math.min(1, Math.max(0, (t - steps[0].t + 0.3) / 0.3)) * (hideAt != null ? Math.max(0, Math.min(1, (hideAt - t) / 0.3)) : 1);
  if (vis <= 0) return null;
  const size = g.cursor;
  return (
    <div style={{ position: "absolute", left: pos.x, top: pos.y, zIndex: 100, opacity: vis, pointerEvents: "none" }}>
      {click > 0 && (
        <div
          style={{
            position: "absolute", left: -size, top: -size, width: size * 2, height: size * 2, borderRadius: "50%",
            border: `${size / 8}px solid rgba(255,255,255,${click})`, transform: `scale(${1.4 - click})`,
          }}
        />
      )}
      <svg width={size} height={size * 1.3} viewBox="0 0 20 26" style={{ transform: `scale(${1 - click * 0.15})`, transformOrigin: "0 0", filter: "drop-shadow(0 3px 6px rgba(0,0,0,.6))" }}>
        <path d="M1 1 L1 21 L6.2 16.4 L9.6 24.4 L13 23 L9.7 15.2 L16.8 15.2 Z" fill="#fff" stroke="#000" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
