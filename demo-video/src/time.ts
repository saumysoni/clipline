// Scene time. Each scene's choreography is written in "design seconds" (DESIGN below); if script.ts gives the scene
// a different length, the same choreography is stretched or squeezed to fit.
import { createContext, useContext } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";

// The current scene's length in frames (set by Video.tsx around each scene).
export const SceneLength = createContext(1);
export const useSceneLength = () => useContext(SceneLength);

export const useSceneTime = (designSeconds: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneLength();
  const t = (frame / durationInFrames) * designSeconds;
  return { t, fps, frame };
};

// Spring progress 0 → 1 starting at design second `at`.
export const sp = (t: number, at: number, fps: number, dur = 0.7, damping = 200) =>
  spring({ frame: (t - at) * fps, fps, durationInFrames: Math.round(dur * fps), config: { damping } });

// A bouncier one, for things popping in.
export const pop = (t: number, at: number, fps: number) =>
  spring({ frame: (t - at) * fps, fps, config: { damping: 14, stiffness: 160, mass: 0.7 } });

export const lin = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const eased = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });

// Text typed out between a and b.
export const typed = (text: string, t: number, a: number, b: number) =>
  text.slice(0, Math.round(lin(t, a, b) * text.length));

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
