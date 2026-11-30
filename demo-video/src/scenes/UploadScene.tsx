// 01 Upload: the video is dropped on "Make Shorts & Reels", sent, then "Making your Shorts" ticks through its stages.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/Device";
import { MakingPage, SetupPage } from "../screens/Setup";
import { Ms, Shell } from "../screens/Shell";
import { VLOG } from "../sampleData";
import { eased, lin, mix, sp, useSceneTime } from "../time";

const DESIGN = 11;
const DROP = 2.5; // the file lands
const MAKE = 3.6; // "Make my 6 Shorts" pressed
const MAKING = 5.4; // the making page shows

const STAGE_AT = [MAKING, 5.9, 7.0, 8.3, 9.5, 10.4];
const MSGS = ["Getting your video", "Listening to every word", "Reading the whole transcript", "Short 3 of 6", "Thumbnail 5 of 6"];

export const UploadScene: React.FC = () => {
  const { t, fps } = useSceneTime(DESIGN);
  const making = t >= MAKING;
  let stage = 0;
  STAGE_AT.forEach((a, i) => { if (t >= a) stage = i; });
  const stagePct = stage < 5 ? lin(t, STAGE_AT[stage], STAGE_AT[stage + 1]) * 100 : 100;

  return (
    <AbsoluteFill>
      <Device
        kind="laptop"
        t={t}
        fps={fps}
        shots={[
          { t: 0, z: 1 },
          { t: 0.9, at: "drop", z: 1.8 },
          { t: 3.0, at: "summary", z: 1.75, ay: 0.7 },
          { t: MAKING + 0.05, at: "tasks", z: 1.75, dur: 1.1 },
        ]}
        cursor={[
          { t: 1.0, x: 1250, y: 720 },
          { t: 1.5, at: "drop", dur: 1.0 },
          { t: 2.9, at: "make", click: true, dur: 0.7 },
        ]}
        cursorHideAt={MAKING - 0.2}
      >
        {(a) => {
          // the file follows the cursor onto the drop zone
          const d = a.drop;
          const fp = sp(t, 1.5, fps, 1.0);
          const fx = d ? mix(1250, d.x + d.w / 2, fp) : 1250;
          const fy = d ? mix(720, d.y + d.h / 2, fp) : 720;
          const landed = t >= DROP;
          return (
            <>
              {!making ? (
                <Shell active="create">
                  <SetupPage hasFile={landed} over={t > 2.0} sendPct={t >= MAKE ? eased(t, MAKE, MAKING - 0.2) * 100 : null} count={6} />
                </Shell>
              ) : (
                <Shell active="drafts">
                  <MakingPage stage={stage} msg={stage < 5 ? MSGS[stage] : ""} pct={stagePct} spin={t * 400} />
                </Shell>
              )}
              {t >= 1.0 && !landed && (
                <div
                  style={{
                    position: "absolute", left: fx - 30, top: fy - 26, display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 14px", borderRadius: 12, background: "var(--raised)", border: "1px solid var(--line-2)",
                    boxShadow: "0 20px 40px -12px rgba(0,0,0,.8)", fontWeight: 600, fontSize: 15, zIndex: 50,
                    opacity: lin(t, 1.0, 1.3) * lin(t, DROP - 0.15, DROP, 1, 0.6), transform: `rotate(${-4 * (1 - fp)}deg)`,
                  }}
                >
                  <Ms i="movie" style={{ color: "var(--primary-text)" }} />
                  <span>{VLOG.file}</span>
                  <span className="mono" style={{ color: "var(--muted)", fontSize: 13 }}>{VLOG.size}</span>
                </div>
              )}
            </>
          );
        }}
      </Device>
    </AbsoluteFill>
  );
};
