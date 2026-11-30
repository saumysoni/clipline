// Dark background with a faint grid (like the app's) and a slow accent glow.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACCENT } from "../script";
import { useKit } from "../kit";

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  // the kit's background: its colour with the red glow, never moved or recoloured
  if (kit) return <AbsoluteFill style={{ background: kit.background }} />;
  const drift = Math.sin(f / 90) * 60;
  return (
    <AbsoluteFill style={{ background: "#07070A" }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `0 ${(f * 0.4) % 72}px`,
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 45%, #000 30%, transparent 85%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 38% at ${50 + drift / 20}% 42%, ${ACCENT}38, transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse 120% 60% at 50% 115%, #000 30%, transparent 70%)" }}
      />
    </AbsoluteFill>
  );
};
