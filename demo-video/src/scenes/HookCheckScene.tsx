// 03 Hook check. There's no screen for this in the app: the check runs on the server (pipeline/hooks.py
// hook_fields() drops a hook with a number the creator never says). So this scene shows it as a graphic around the
// real hook box (js/hooks.js) on a phone: what was said, the AI's hook ideas being checked, the untrue one dropped.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/Device";
import { HookBox, PostText, ShortCard } from "../screens/Review";
import { Ms, Shell } from "../screens/Shell";
import { HOOK_CHECK, SHORTS } from "../sampleData";
import { ACCENT } from "../script";
import { eased, lin, pop, sp, useSceneTime } from "../time";
import { RED, useKit } from "../kit";

// a #RRGGBB colour at some opacity
const alpha = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

export const HOOK_CHECK_DESIGN = 10;
const DESIGN = HOOK_CHECK_DESIGN;
// When things happen, in design seconds: the demo's, or (a Story) on the voice's words.
export type HookCues = { scanA: number; scanB: number; bad: number; gone: number; good: number };
const DEFAULT_CUES: HookCues = { scanA: 1.8, scanB: 3.2, bad: 3.3, gone: 4.7, good: 5.5 };

const Num: React.FC<{ n: string; tone: "bad" | "good" | null; p: number }> = ({ n, tone, p }) => {
  const kit = useKit(); // the kit: the made-up number in red, the true one in the text colour
  const bad = kit ? alpha(RED, 0.18 * p) : `rgba(255,107,107,${0.28 * p})`;
  const good = kit ? alpha(kit.device === "light" ? "#111011" : "#FFFFFF", 0.12 * p) : `rgba(52,211,153,${0.25 * p})`;
  return (
  <span
    style={{
      background: tone === "bad" ? bad : tone === "good" ? good : "transparent",
      color: tone === "bad" ? "var(--bad)" : tone === "good" ? "var(--good)" : "inherit",
      textDecoration: tone === "bad" && p > 0.6 ? "line-through" : "none",
      borderRadius: 5,
      padding: "0 3px",
    }}
  >
    {n}
  </span>
  );
};

const Tag: React.FC<{ tone: "bad" | "good"; icon: string; text: string; p: number }> = ({ tone, icon, text, p }) => (
  <span
    className={"tag " + tone}
    style={{ position: "absolute", right: 8, top: 7, transform: `scale(${p})`, transformOrigin: "right center", opacity: Math.min(1, p) }}
  >
    <Ms i={icon} />{text}
  </span>
);

// offsetY moves the transcript box, the verdict and the phone down (Stories: clear of Instagram's top bar).
export const HookCheckScene: React.FC<{ cues?: HookCues; offsetY?: number }> = ({ cues = DEFAULT_CUES, offsetY = 0 }) => {
  const { t, fps } = useSceneTime(DESIGN);
  const SCAN_A = cues.scanA, SCAN_B = cues.scanB;
  const BAD = cues.bad; // the made-up number is caught
  const GONE = cues.gone; // the bad hook is dropped
  const GOOD = cues.good; // the true one is confirmed
  const PICK = Math.min(GOOD + 1.4, DESIGN - 3.1), APPLY = PICK + 1.0, APPLIED = APPLY + 0.5;
  const s = SHORTS[1];
  const badP = pop(t, BAD, fps);
  const goneP = eased(t, GONE, GONE + 0.6);
  const goodP = pop(t, GOOD, fps);
  const scan = lin(t, SCAN_A, SCAN_B);
  const applied = t >= APPLIED;
  const chosenGood = t >= PICK + 0.6;
  const bubbleP = sp(t, 0.5, fps, 0.7);
  const scanning = t >= SCAN_A - 0.3 && t < GOOD + 0.6;
  const kit = useKit();
  const accent = kit ? RED : ACCENT;
  const badLine = (a: number) => (kit ? alpha(RED, a) : `rgba(255,107,107,${a})`);
  const goodLine = (a: number) => (kit ? alpha(kit.device === "light" ? "#111011" : "#FFFFFF", a) : `rgba(52,211,153,${a})`);

  const opts = [
    { id: "c", key: "curiosity", text: s.hooks.curiosity, checked: false },
    {
      id: "bad",
      key: "story",
      anchor: "bad",
      checked: !chosenGood,
      text: <>I spent <Num n={HOOK_CHECK.badNumber} tone={t >= BAD ? "bad" : null} p={badP} /> in one weekend</>,
      extra: t >= BAD ? <Tag tone="bad" icon="block" text="Never said" p={badP} /> : null,
      style: {
        maxHeight: 90 * (1 - goneP), opacity: 1 - goneP, overflow: "hidden",
        marginBottom: -6 * goneP,
        outline: t >= BAD ? `2px solid ${badLine(badP)}` : "none", borderRadius: 9,
      } as React.CSSProperties,
    },
    {
      id: "good",
      key: "bold",
      anchor: "good",
      checked: chosenGood,
      text: <><Num n={HOOK_CHECK.goodNumber} tone={t >= GOOD ? "good" : null} p={goodP} /> for 48 hours. Worth it?</>,
      extra: t >= GOOD ? <Tag tone="good" icon="check" text={"Said at " + HOOK_CHECK.saidAt} p={goodP} /> : null,
      style: { outline: t >= GOOD ? `2px solid ${goodLine(goodP)}` : "none", borderRadius: 9 } as React.CSSProperties,
    },
  ];

  return (
    <AbsoluteFill>
      <Device
        kind="phone"
        t={t}
        fps={fps}
        stageY={960 + offsetY * 0.5}
        shots={[
          { t: 0, z: 1 },
          { t: 1.1, at: "hookbox", z: 1.3, ay: 0.42 },
        ]}
        cursor={[
          { t: PICK - 0.2, at: "good", ax: 0.15 },
          { t: PICK, at: "good", ax: 0.12, click: true, dur: 0.4 },
          { t: APPLY - 0.4, at: "apply", click: true, dur: 0.5 },
        ]}
        cursorHideAt={APPLIED + 0.6}
      >
        {(a) => {
          // scanning light sweeping over the hook ideas
          const box = a.hookbox;
          return (
            <>
              <Shell active="drafts" mainStyle={{ padding: 10 }}>
                <div style={{ transform: "translateY(-372px)" }}>
                  <ShortCard
                    s={s}
                    t={t}
                    style={{ position: "relative", top: "auto", left: "auto", transform: "none", width: "auto", maxHeight: "none", padding: "14px 12px", zIndex: 1 }}
                    hook={
                      <HookBox
                        anchor="hookbox"
                        now={applied ? HOOK_CHECK.goodHook : s.hooks.curiosity}
                        editing={!applied}
                        opts={opts}
                        input={chosenGood ? HOOK_CHECK.goodHook : HOOK_CHECK.badHook}
                      />
                    }
                    post={<PostText s={s} tags={s.hashtags} typing="" tab="youtube" />}
                  />
                </div>
              </Shell>
              {box && scanning && (
                <div
                  style={{
                    position: "absolute", left: box.x + 4, width: box.w - 8, top: box.y + 50 + scan * 150, height: 28,
                    background: `linear-gradient(180deg, transparent, ${accent}55, transparent)`, opacity: Math.sin(Math.PI * scan),
                    pointerEvents: "none", zIndex: 40,
                  }}
                />
              )}
              {box && applied && (
                <div
                  style={{
                    position: "absolute", left: box.x - 3, top: box.y - 3, width: box.w + 6, height: box.h + 6, borderRadius: 12,
                    boxShadow: `0 0 0 2px var(--good), 0 0 30px -4px var(--good)`, opacity: lin(t, APPLIED, APPLIED + 0.3) * lin(t, 9.6, 10, 1, 0.4),
                    pointerEvents: "none", zIndex: 40,
                  }}
                />
              )}
            </>
          );
        }}
      </Device>

      {/* What was said (the transcript), above the phone */}
      <div
        style={{
          position: "absolute", left: 80, right: 80, top: 240 + offsetY, padding: "26px 30px", borderRadius: 26,
          background: kit ? kit.card : "rgba(17,17,23,.94)", border: `1px solid ${kit ? kit.cardBorder : "rgba(255,255,255,.14)"}`,
          boxShadow: kit ? "none" : "0 40px 80px -20px #000",
          opacity: bubbleP, transform: `translateY(${(1 - bubbleP) * -30}px)`, zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, font: "700 22px 'JetBrains Mono'", letterSpacing: ".08em", textTransform: "uppercase", color: kit ? kit.sub : "#A3A6B8", marginBottom: 12 }}>
          <span className="ms" style={{ fontFamily: "Material Symbols Outlined", fontSize: 30, color: kit ? RED : "#FFD60A" }}>record_voice_over</span>
          What you said
          <span style={{ marginLeft: "auto", color: kit ? kit.ink : "#F3F4F8" }}>{HOOK_CHECK.saidAt}</span>
        </div>
        <div style={{ font: "600 38px/1.35 'Plus Jakarta Sans'", color: kit ? kit.ink : "#F3F4F8" }}>
          {HOOK_CHECK.said[0]}{" "}
          <span
            style={{
              color: kit ? (t >= GOOD ? "#FFFFFF" : kit.ink) : t >= GOOD ? "#34D399" : "#fff",
              background: kit
                ? (t >= GOOD ? alpha(RED, Math.min(1, goodP)) : goodLine(0.08))
                : t >= GOOD ? `rgba(52,211,153,${0.22 * Math.min(1, goodP)})` : "rgba(255,255,255,.08)",
              padding: "0 8px", borderRadius: 8, fontWeight: 800,
            }}
          >
            {HOOK_CHECK.said[1]}
          </span>{" "}
          {HOOK_CHECK.said[2]}
        </div>
      </div>

      {/* the check's verdicts, as a label */}
      {scanning && (
        <div
          style={{
            position: "absolute", left: 0, right: 0, top: 520 + offsetY, display: "flex", justifyContent: "center", zIndex: 21,
            opacity: lin(t, SCAN_A - 0.3, SCAN_A) * lin(t, GOOD + 0.3, GOOD + 0.6, 1, 0),
          }}
        >
          <div style={{ font: "700 26px 'JetBrains Mono'", letterSpacing: ".06em", textTransform: "uppercase", color: "#fff", background: accent, padding: "12px 20px", borderRadius: 14, boxShadow: kit ? "none" : `0 16px 40px -10px ${ACCENT}` }}>
            {t < BAD ? "Checking every number…" : t < GOOD ? "$5,000? Never said. Dropped." : "$2,000? Said at " + HOOK_CHECK.saidAt}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
