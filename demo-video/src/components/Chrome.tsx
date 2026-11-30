// What sits on top of every scene: the step label (top left), the logo (top right) and the captions (bottom).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, CaptionLine, SceneScript } from "../script";
import { Logo } from "./Logo";
import { useSceneLength } from "../time";

export const StepLabel: React.FC<{ step: string; label: string; top?: number }> = ({ step, label, top = 92 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - 4, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top,
        display: "flex",
        alignItems: "center",
        gap: 18,
        opacity: p,
        transform: `translateX(${(1 - p) * -40}px)`,
        font: "700 34px/1 'JetBrains Mono', monospace",
        letterSpacing: ".08em",
        textTransform: "uppercase",
      }}
    >
      <span
        style={{
          color: "#fff",
          background: ACCENT,
          padding: "10px 14px",
          borderRadius: 12,
          boxShadow: `0 10px 30px -8px ${ACCENT}`,
        }}
      >
        {step}
      </span>
      <span style={{ color: "#F3F4F8" }}>{label}</span>
    </div>
  );
};

// Darkens the top of the frame so the step label and logo stay readable over a zoomed-in screen.
// below: where the shade ends, in px from the top (Stories put their label lower, so it reaches further down)
export const TopShade: React.FC<{ below?: number }> = ({ below = 270 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(to bottom, rgba(7,7,10,.92) 0px, rgba(7,7,10,.7) ${below * 0.57}px, rgba(7,7,10,0) ${below}px)`, pointerEvents: "none" }} />
);

export const CornerLogo: React.FC<{ top?: number }> = ({ top = 84 }) => (
  <div style={{ position: "absolute", right: 64, top }}>
    <Logo size={64} />
  </div>
);

// Splits a line into words, marking those inside the highlight phrase.
const words = (line: CaptionLine) => {
  const lower = line.text.toLowerCase();
  const start = lower.indexOf(line.highlight.toLowerCase());
  const end = start < 0 ? -1 : start + line.highlight.length;
  const out: { w: string; hi: boolean }[] = [];
  let i = 0;
  for (const w of line.text.split(" ")) {
    const a = i, b = i + w.length;
    out.push({ w, hi: start >= 0 && a < end && b > start });
    i = b + 1;
  }
  return out;
};

// One caption line at a time: words spring in, the highlighted word in the accent colour, the line slides away.
// bottom: where the lowest caption row ends, from the bottom of the frame (Stories keep clear of the reply box)
export const Captions: React.FC<{ scene: SceneScript; bottom?: number }> = ({ scene, bottom = 190 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneLength();
  const lines = scene.captions;
  if (!lines.length) return null;
  const share = durationInFrames / lines.length;
  const starts = lines.map((l, i) => (l.at != null ? Math.round(l.at * fps) : Math.round(i * share)));
  let cur = 0;
  starts.forEach((s, i) => { if (f >= s) cur = i; });
  const from = starts[cur];
  const to = cur + 1 < lines.length ? starts[cur + 1] : durationInFrames;
  const local = f - from;
  const out = interpolate(f, [to - 6, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isLast = cur === lines.length - 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{ background: "linear-gradient(to top, rgba(7,7,10,.96) 0%, rgba(7,7,10,.82) 17%, rgba(7,7,10,0) 32%)" }}
      />
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          bottom,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignContent: "flex-end",
          columnGap: 22,
          rowGap: 6,
          textAlign: "center",
          opacity: isLast ? 1 : out,
          transform: `translateY(${isLast ? 0 : (1 - out) * -24}px)`,
        }}
      >
        {words(lines[cur]).map((w, i) => {
          const p = spring({ frame: local - i * 2, fps, config: { damping: 15, stiffness: 180, mass: 0.6 } });
          return (
            <span
              key={i}
              style={{
                font: "800 76px/1.12 Unbounded, sans-serif",
                letterSpacing: "-.02em",
                color: w.hi ? "#fff" : "#F3F4F8",
                background: w.hi ? ACCENT : "transparent",
                padding: w.hi ? "0 16px 4px" : 0,
                borderRadius: 16,
                boxShadow: w.hi ? `0 14px 40px -10px ${ACCENT}` : "none",
                textShadow: w.hi ? "none" : "0 4px 24px rgba(0,0,0,.6)",
                opacity: Math.min(1, p * 1.4),
                transform: `translateY(${(1 - p) * 34}px) scale(${0.85 + p * 0.15})`,
                display: "inline-block",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
