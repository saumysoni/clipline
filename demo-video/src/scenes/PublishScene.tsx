// 04 Publish: the long video's upload page (title ideas, chapters, tags, thumbnail, Upload), then its Shorts lined up
// one a day.
import React from "react";
import { useAccent, useKit } from "../kit";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/Device";
import { Thumb } from "../components/Thumb";
import { PublishPage } from "../screens/Publish";
import { Shell } from "../screens/Shell";
import { PUBLISH, SHORTS } from "../sampleData";
import { ACCENT } from "../script";
import { eased, lin, pop, sp, useSceneTime } from "../time";

const DESIGN = 11;
const PICK = 2.15; // a title idea is chosen
const DUO = 6.6; // Duotone look
const UP = 8.1, DONE = 9.0;
const DAYS = ["Wed 26", "Thu 27", "Fri 28", "Sat 29", "Sun 30", "Mon 1"];

export const PublishScene: React.FC = () => {
  const { t, fps } = useSceneTime(DESIGN);
  const kit = useKit();
  const accent = useAccent(ACCENT);
  const chosen = t >= PICK ? PUBLISH.chosen : 0;
  const glow = lin(t, 3.6, 3.9) * lin(t, 4.9, 5.2, 1, 0);
  const shortsP = sp(t, DONE - 0.1, fps, 0.6);
  return (
    <AbsoluteFill>
      <Device
        kind="laptop"
        t={t}
        fps={fps}
        shots={[
          { t: 0, z: 1 },
          { t: 0.9, at: "ideas", z: 2.2 },
          { t: 3.1, at: "desc", z: 2.0 },
          { t: 5.1, at: "tagsin", z: 2.3 },
          { t: 6.0, at: "thumbcard", z: 2.1 },
          { t: 7.3, at: "pubcard", z: 2.1, ay: 0.6 },
          { t: DONE + 0.1, z: 1.15, dur: 0.8 },
        ]}
        cursor={[
          { t: 1.3, at: "idea1", ax: 0.4 },
          { t: 1.6, at: "idea1", ax: 0.45, click: true, dur: 0.5 },
          { t: 6.0, at: "duo", click: true },
          { t: 7.5, at: "upload", click: true },
        ]}
        cursorHideAt={DONE}
      >
        <Shell active="videos">
          <PublishPage
            title={PUBLISH.titles[chosen]}
            chosen={chosen}
            look={t >= DUO ? "duotone" : "frame"}
            upPct={t >= UP ? eased(t, UP, DONE) * 100 : null}
            done={t >= DONE}
            chapterGlow={glow}
          />
        </Shell>
      </Device>

      {/* the Shorts, scheduled one a day (a graphic, over the page) */}
      {t >= DONE - 0.2 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: shortsP }}>
          <div style={{ font: "700 26px 'JetBrains Mono'", letterSpacing: ".06em", textTransform: "uppercase", color: "#fff", background: accent, padding: "10px 18px", borderRadius: 12 }}>
            6 Shorts · one a day
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            {SHORTS.map((s, i) => {
              const p = pop(t, DONE + i * 0.08, fps);
              return (
                <div key={s.idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `translateY(${(1 - p) * 60}px)`, opacity: Math.min(1, p) }}>
                  <div style={{ position: "relative", width: 130, height: 231, borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 40px -14px #000, 0 0 0 2px rgba(255,255,255,.1)" }}>
                    <Thumb scenery={s.scenery} line1={s.line1} line2={s.line2} accentIdx={i} />
                  </div>
                  <span style={{ font: "700 20px 'JetBrains Mono'", color: kit ? kit.ink : "#F3F4F8" }}>{DAYS[i]}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
