// A daily Story image (1080×1920, a still): the day's feature on the real screens, and a clear ask to follow
// @pitcrew_app. Each day has its own theme (src/images/themes.ts). Everything that matters stays between y 270 and
// y 1580, clear of what Instagram draws over a Story (its top bar, and the reply box at the bottom).
import React from "react";
import { AbsoluteFill } from "remotion";
import "../fonts";
import "../app-css/app.css";
import "../local.css";
import { LogoMark } from "../components/Logo";
import { Device } from "../components/Device";
import { Shell } from "../screens/Shell";
import { ReviewPage } from "../screens/Review";
import { THEMES, Theme } from "./themes";
import images from "./images.json";

type Day = { day: number; feature: string; theme: string; tag: string; headline: [string, string]; line: string };
const CFG = images as unknown as { handle: string; reason: string; share: string; days: Day[] };
export const IMAGE_DAYS = CFG.days;
const TOP = 270;
const BOTTOM = 1580;
const SLOT_W = 640, SLOT_H = 124; // about the size of a Mention sticker made a little bigger
const SLOT_TOP = BOTTOM - SLOT_H - 72;

// the page's texture
const Pattern: React.FC<{ th: Theme }> = ({ th }) => {
  const ink = th.ink;
  if (th.pattern === "grain")
    return (
      <AbsoluteFill style={{ opacity: 0.35, mixBlendMode: "multiply" }}>
        <svg width="100%" height="100%"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.5 0" /></filter><rect width="100%" height="100%" filter="url(#grain)" /></svg>
      </AbsoluteFill>
    );
  if (th.pattern === "dots")
    return <AbsoluteFill style={{ backgroundImage: `radial-gradient(${ink}22 2.5px, transparent 2.5px)`, backgroundSize: "34px 34px" }} />;
  if (th.pattern === "grid")
    return (
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.09) 1px, transparent 1px), linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)", backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px" }} />
    );
  if (th.pattern === "rays")
    return <AbsoluteFill style={{ background: `repeating-conic-gradient(from 0deg at 50% 62%, ${ink}0d 0deg 6deg, transparent 6deg 12deg)` }} />;
  if (th.pattern === "checker")
    return (
      <div style={{ position: "absolute", left: -200, right: -200, top: 1010, height: 220, transform: "rotate(-8deg)", opacity: 0.9,
        backgroundImage: `conic-gradient(${ink} 25%, transparent 0 50%, ${ink} 0 75%, transparent 0)`, backgroundSize: "88px 88px" }} />
    );
  return null;
};

const Headline: React.FC<{ th: Theme; text: string; hi: string }> = ({ th, text, hi }) => {
  const i = text.toLowerCase().indexOf(hi.toLowerCase());
  const [a, b, c] = i < 0 ? [text, "", ""] : [text.slice(0, i), text.slice(i, i + hi.length), text.slice(i + hi.length)];
  return (
    <div style={{ font: "800 88px/1.1 Unbounded, sans-serif", letterSpacing: "-.025em", color: th.ink }}>
      {a}
      <span style={{ background: th.hiBg, color: th.hiInk, padding: "0 16px 6px", borderRadius: 18, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{b}</span>
      {c}
    </div>
  );
};

// The day's feature, drawn from the real screens in a fixed state (centre at y ≈ 1090).
const FEATURE: Record<string, React.FC<{ th: Theme }>> = {
  shorts: ({ th }) => (
    <Device kind="laptop" t={0} fps={30} enterAt={-5} stageY={1036} theme={th.device} shots={[{ t: 0, z: 0.74 }]}>
      <Shell active="drafts">
        <ReviewPage tileP={() => 1} picked={new Set([1, 2, 4])} />
      </Shell>
    </Device>
  ),
};

export const Poster: React.FC<{ day: number }> = ({ day }) => {
  const d = IMAGE_DAYS.find((x) => x.day === day) ?? IMAGE_DAYS[0];
  const th = THEMES[d.theme];
  const Feature = FEATURE[d.feature];
  return (
    <AbsoluteFill style={{ background: th.background, fontFamily: "'Plus Jakarta Sans', sans-serif", overflow: "hidden" }}>
      <Pattern th={th} />
      {/* top row: logo + name, and what today's feature is */}
      <div style={{ position: "absolute", left: 70, right: 70, top: TOP, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <LogoMark size={64} />
          <span style={{ font: "800 34px/1 Unbounded, sans-serif", letterSpacing: ".04em", textTransform: "uppercase", color: th.ink }}>Pit Crew</span>
        </div>
        <span style={{ font: "700 24px/1 'JetBrains Mono', monospace", letterSpacing: ".08em", textTransform: "uppercase", color: th.ink, border: `2px solid ${th.ink}`, padding: "12px 16px", borderRadius: 999 }}>
          {d.tag}
        </span>
      </div>
      {/* the message */}
      <div style={{ position: "absolute", left: 70, right: 70, top: TOP + 120 }}>
        <Headline th={th} text={d.headline[0]} hi={d.headline[1]} />
        <div style={{ marginTop: 26, font: "600 40px/1.35 'Plus Jakarta Sans', sans-serif", color: th.sub, maxWidth: 900 }}>{d.line}</div>
      </div>
      {/* the feature */}
      {Feature && <Feature th={th} />}
      {/* the ask: follow. The dashed slot is where Instagram's Mention sticker (@pitcrew_app) goes when posting: the
          sticker is what makes it tappable (a picture can't be); the faint handle inside still reads if it's smaller. */}
      <div style={{ position: "absolute", left: 70, right: 70, top: SLOT_TOP - 74, display: "flex", alignItems: "center", justifyContent: "center", gap: 14,
        font: "800 40px/1 'Plus Jakarta Sans', sans-serif", color: th.ink }}>
        <span style={{ fontFamily: "Material Symbols Outlined", fontSize: 48, lineHeight: 1 }}>touch_app</span>
        Tap below to follow us
      </div>
      <div style={{ position: "absolute", left: 540 - SLOT_W / 2, width: SLOT_W, top: SLOT_TOP, height: SLOT_H, borderRadius: SLOT_H / 2,
        border: `4px dashed ${th.ink}`, background: `${th.button}14`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <span style={{ fontFamily: "Material Symbols Outlined", fontSize: 54, lineHeight: 1, color: th.ink, opacity: 0.45 }}>person_add</span>
        <span style={{ font: "800 48px/1 'Plus Jakarta Sans', sans-serif", color: th.ink, opacity: 0.45 }}>{CFG.handle}</span>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: SLOT_TOP + SLOT_H + 26, textAlign: "center", font: "600 28px/1.2 'Plus Jakarta Sans', sans-serif", color: th.sub }}>
        {CFG.reason} · {CFG.share}
      </div>
    </AbsoluteFill>
  );
};
