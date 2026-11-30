// 05 Results: Analytics › Videos. Each clip's first 7 days on YouTube and Instagram, then the side-by-side bars.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/Device";
import { AnalyticsPage } from "../screens/Analytics";
import { Shell } from "../screens/Shell";
import { eased, sp, useSceneTime } from "../time";

const DESIGN = 10;
const HOVER = 4.2;

export const ResultsScene: React.FC = () => {
  const { t, fps } = useSceneTime(DESIGN);
  return (
    <AbsoluteFill>
      <Device
        kind="laptop"
        t={t}
        fps={fps}
        shots={[
          { t: 0, z: 1 },
          { t: 0.9, at: "chart", z: 1.4 },
          { t: 5.4, at: "pairs", z: 1.6, ay: 0.55, dur: 1.1 },
          { t: 8.7, at: "likes", z: 2.0 },
        ]}
      >
        <Shell active="analytics">
          <AnalyticsPage
            lineP={eased(t, 1.4, 3.9)}
            hover={t >= HOVER ? 1 : null}
            hoverP={sp(t, HOVER, fps, 0.4) * (1 - sp(t, 5.6, fps, 0.4))}
            barsP={eased(t, 6.2, 8.3)}
            scroll={eased(t, 5.2, 6.2) * 330}
          />
        </Shell>
      </Device>
    </AbsoluteFill>
  );
};
