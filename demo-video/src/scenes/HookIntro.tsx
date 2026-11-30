// 00 Hook: one long video splits into a fan of vertical Shorts.
import React from "react";
import { useAccent } from "../kit";
import { AbsoluteFill } from "remotion";
import { Thumb } from "../components/Thumb";
import { SHORTS, VLOG } from "../sampleData";
import { ACCENT } from "../script";
import { mix, pop, sp, useSceneTime } from "../time";

const DESIGN = 3;

export const HookIntro: React.FC = () => {
  const { t, fps } = useSceneTime(DESIGN);
  const accent = useAccent(ACCENT);
  const inP = sp(t, 0, fps, 0.6);
  const split = sp(t, 0.95, fps, 0.8);
  const W = 880, H = 495;
  return (
    <AbsoluteFill>
      {/* the long video */}
      <div
        style={{
          position: "absolute", left: 540 - W / 2, top: 760 - H / 2, width: W, height: H, borderRadius: 28, overflow: "hidden",
          opacity: inP * (1 - split), transform: `scale(${(0.85 + 0.15 * inP) * (1 - split * 0.35)})`,
          boxShadow: `0 40px 90px -30px #000, 0 0 0 2px rgba(255,255,255,.08)`,
        }}
      >
        <Thumb scenery="aurora" wide line1="48 HOURS" line2="ICELAND" t={t} />
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, height: 8, borderRadius: 8, background: "rgba(255,255,255,.25)" }}>
          <div style={{ width: `${mix(4, 100, Math.min(1, t / 1))}%`, height: "100%", borderRadius: 8, background: accent }} />
        </div>
        <div style={{ position: "absolute", right: 24, top: 22, font: "700 30px 'JetBrains Mono'", color: "#fff", background: "rgba(0,0,0,.6)", padding: "6px 12px", borderRadius: 10 }}>
          {VLOG.length}
        </div>
      </div>
      {/* the Shorts it becomes */}
      {SHORTS.map((s, i) => {
        const p = pop(t, 1.0 + i * 0.07, fps);
        const off = i - 2.5;
        const x = 540 + off * 152 * p;
        const y = 790 + Math.abs(off) * 26 * p;
        return (
          <div
            key={s.idx}
            style={{
              position: "absolute", left: x - 115, top: y - 205, width: 230, height: 410, borderRadius: 22, overflow: "hidden",
              opacity: Math.min(1, split * 2), transform: `rotate(${off * 6 * p}deg) scale(${0.5 + 0.5 * p})`,
              boxShadow: "0 30px 60px -20px #000, 0 0 0 2px rgba(255,255,255,.1)", zIndex: 10 - Math.round(Math.abs(off) * 2),
            }}
          >
            <Thumb scenery={s.scenery} line1={s.line1} line2={s.line2} accentIdx={i} t={t} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
