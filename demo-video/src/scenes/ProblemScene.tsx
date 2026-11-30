// 00 The demo's opening, on its lines (script.ts SCENES[0].captions): where the Shorts & Reels you scroll come from
// (a feed), one long video cut up by hand, the four jobs, hours of work (a stopwatch), and Pit Crew (the logo). Drawn
// in the brand kit's colours.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Thumb } from "../components/Thumb";
import { LogoMark, Wordmark } from "../components/Logo";
import { SHORTS, VLOG } from "../sampleData";
import { SCENES } from "../script";
import { RED, THEMES, useKit } from "../kit";
import { eased, lin, mix, pop, sp } from "../time";

const Icon: React.FC<{ i: string; size: number; color: string }> = ({ i, size, color }) => (
  <span style={{ fontFamily: "Material Symbols Outlined", fontSize: size, lineHeight: 1, color }}>{i}</span>
);

const JOBS: [string, string][] = [["search", "Find the good bits"], ["crop", "Crop to vertical"], ["closed_caption", "Add captions"], ["send", "Post it everywhere"]];

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const th = useKit() ?? THEMES.dark;
  const b = SCENES[0].captions.map((c) => c.at ?? 0); // 0 hey · 1 the Shorts you scroll · 2 one long video · 3 cut by hand · 4 jobs · 5 more jobs · 6 hours · 7 Pit Crew
  const card: React.CSSProperties = { background: th.card, border: `1px solid ${th.cardBorder}`, borderRadius: 28 };

  // A: the feed
  const phoneIn = sp(t, 0, fps, 0.6);
  const phoneOut = eased(t, b[2] - 0.2, b[2] + 0.4);
  const scroll = Math.max(0, t - b[1] + 0.2); // swipes once the line starts
  const swipe = Math.floor(scroll / 0.85) + eased(scroll % 0.85, 0.45, 0.85);
  // B: the long video, cut by hand
  const longIn = sp(t, b[2], fps, 0.7);
  const cuts = [0.35, 0.75, 1.15].map((d) => eased(t, b[3] + d, b[3] + d + 0.25));
  // C: the jobs
  const jobAt = [b[4], b[4] + 0.9, b[5], b[5] + 0.6];
  // D: hours
  const hours = sp(t, b[6], fps, 0.5);
  const run = lin(t, b[6], b[7] - 0.1);
  const secs = Math.round(mix(0, 3 * 3600 + 47 * 60 + 12, eased(run, 0, 1)));
  const clock = `${Math.floor(secs / 3600)}:${String(Math.floor(secs / 60) % 60).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  // E: Pit Crew
  const away = eased(t, b[7] - 0.05, b[7] + 0.4); // everything before clears
  const logo = pop(t, b[7] + 0.35, fps);
  const word = sp(t, b[7] + 0.7, fps, 0.6);
  const dim = 1 - 0.65 * hours;

  return (
    <AbsoluteFill>
      {/* A: a phone scrolling Shorts & Reels */}
      {phoneOut < 1 && (
        <div style={{ position: "absolute", left: 540 - 210, top: 360, width: 420, height: 800, borderRadius: 54, background: "#000", padding: 12,
          boxShadow: "0 40px 90px -30px rgba(0,0,0,.8), inset 0 0 0 2px rgba(255,255,255,.12)",
          opacity: phoneIn * (1 - phoneOut), transform: `translateY(${(1 - phoneIn) * 60 - phoneOut * 80}px) scale(${0.92 + 0.08 * phoneIn - 0.1 * phoneOut})` }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 44, overflow: "hidden" }}>
            {[0, 1, 2, 3].map((k) => {
              const n = Math.floor(swipe) + k;
              const s = SHORTS[n % SHORTS.length];
              return (
                <div key={n} style={{ position: "absolute", left: 0, right: 0, height: "100%", top: `${(n - swipe) * 100}%` }}>
                  <Thumb scenery={s.scenery} line1={s.line1} line2={s.line2} accentIdx={n % SHORTS.length} t={t} />
                </div>
              );
            })}
            <div style={{ position: "absolute", right: 16, bottom: 120, display: "flex", flexDirection: "column", gap: 26, alignItems: "center" }}>
              {["favorite", "chat_bubble", "send"].map((i) => <Icon key={i} i={i} size={44} color="#FFFFFF" />)}
            </div>
          </div>
        </div>
      )}

      {/* B: one long video, cut up by hand */}
      {t >= b[2] - 0.2 && (
        <div style={{ position: "absolute", left: 90, width: 900, top: 330, opacity: longIn * (1 - away) * dim, transform: `translateY(${(1 - longIn) * 50}px)` }}>
          <div style={{ position: "relative", width: 900, height: 506, borderRadius: 28, overflow: "hidden", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)" }}>
            <Thumb scenery="aurora" wide line1="48 HOURS" line2="ICELAND" t={t} />
            <div style={{ position: "absolute", right: 22, top: 20, font: "700 30px 'JetBrains Mono'", color: "#FFFFFF", background: "rgba(17,16,17,.75)", padding: "6px 14px", borderRadius: 10 }}>{VLOG.length}</div>
          </div>
          {/* its timeline, cut in three places */}
          <div style={{ position: "relative", height: 84, marginTop: 26, display: "flex" }}>
            {[0, 1, 2, 3].map((k) => {
              const open = (k > 0 ? cuts[k - 1] : 0) * 7;
              return (
                <div key={k} style={{ flex: [1.2, 0.9, 1.4, 1][k], marginLeft: k ? 6 + open * 2 : 0, borderRadius: 12,
                  background: `repeating-linear-gradient(90deg, #3a0a14 0 46px, #1F1E1F 46px 50px)`, border: `1px solid ${th.cardBorder}` }} />
              );
            })}
            {cuts.map((c, k) => c > 0 && (
              <div key={k} style={{ position: "absolute", top: -26, left: `${[22, 39, 66][k]}%`, transform: `translateX(-50%) scale(${0.6 + 0.4 * c})`, opacity: c }}>
                <Icon i="content_cut" size={40} color={RED} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* C: the jobs it takes */}
      <div style={{ position: "absolute", left: 90, width: 900, top: 990, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, opacity: (1 - away) * dim }}>
        {JOBS.map(([i, text], k) => {
          const p = pop(t, jobAt[k], fps);
          return (
            <div key={i} style={{ ...card, display: "flex", alignItems: "center", gap: 18, padding: "22px 26px", opacity: Math.min(1, p), transform: `scale(${0.8 + 0.2 * p})` }}>
              <Icon i={i} size={42} color={RED} />
              <span style={{ font: "700 30px/1.2 'Plus Jakarta Sans'", color: th.ink }}>{text}</span>
            </div>
          );
        })}
      </div>

      {/* D: hours of work */}
      {t >= b[6] - 0.1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", opacity: hours * (1 - away), transform: `scale(${0.85 + 0.15 * hours})` }}>
          <div style={{ ...card, display: "flex", alignItems: "center", gap: 26, padding: "34px 48px", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)" }}>
            <Icon i="timer" size={96} color={RED} />
            <span style={{ font: "700 110px/1 'JetBrains Mono'", color: th.ink, fontVariantNumeric: "tabular-nums" }}>{clock}</span>
          </div>
        </div>
      )}

      {/* E: so we built Pit Crew */}
      {t >= b[7] && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
          <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -12}deg)`, filter: "drop-shadow(0 30px 60px rgba(0,0,0,.5))" }}>
            <LogoMark size={250} />
          </div>
          <div style={{ opacity: word, transform: `translateY(${(1 - word) * 20}px)` }}>
            <Wordmark size={64} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
