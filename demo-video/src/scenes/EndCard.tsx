// End card: logo, the line from script.ts END_CARD, and the call to action.
import React from "react";
import { AbsoluteFill } from "remotion";
import { LogoMark, Wordmark } from "../components/Logo";
import { ACCENT, END_CARD } from "../script";
import { pop, sp, useSceneTime } from "../time";
import { RED, useKit } from "../kit";

const DESIGN = 4.5;

// Stories pass their own call to action and the "AI voice" note; the demo uses END_CARD as it is.
// contact: Stories show how to reach Pit Crew (a DM on Instagram, or an email) instead of the button and web address.
export type Contact = { instagram: string; email: string };
export const EndCard: React.FC<{ ctaText?: string; aiVoice?: boolean; contact?: Contact }> = ({ ctaText = END_CARD.cta, aiVoice = false, contact }) => {
  const { t, fps } = useSceneTime(DESIGN);
  const logo = pop(t, 0.1, fps);
  const word = sp(t, 0.45, fps, 0.6);
  const head = sp(t, 0.8, fps, 0.7);
  const cta = pop(t, 1.3, fps);
  const soon = sp(t, 1.9, fps, 0.6);
  const h = END_CARD.headline;
  const i = h.toLowerCase().indexOf(END_CARD.highlight.toLowerCase());
  const parts = i < 0 ? [h, "", ""] : [h.slice(0, i), h.slice(i, i + END_CARD.highlight.length), h.slice(i + END_CARD.highlight.length)];
  const kit = useKit();
  if (kit) {
    // the brand kit: the Story logo (250 px, centred, its one shadow), the wordmark, a 66 px headline with the red block,
    // the follow button, muted text, the Game Mode note as a card; four colours only
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -12}deg)`, filter: "drop-shadow(0 30px 60px rgba(0,0,0,.5))" }}>
          <LogoMark size={250} />
        </div>
        <div style={{ marginTop: 44, opacity: word, transform: `translateY(${(1 - word) * 20}px)` }}>
          <Wordmark size={64} />
        </div>
        <div style={{ marginTop: 52, maxWidth: 904, textAlign: "center", font: "700 66px/1.32 Unbounded, sans-serif", letterSpacing: "-1px", color: kit.ink, opacity: head, transform: `translateY(${(1 - head) * 30}px)` }}>
          {parts[0]}
          <span style={{ color: "#FFFFFF", background: RED, padding: "2px 26px 12px 22px", borderRadius: 22, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{parts[1]}</span>
          {parts[2]}
        </div>
        <div style={{ marginTop: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 24, transform: `scale(${cta})`, opacity: Math.min(1, cta) }}>
          {contact ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 16, font: "700 44px/1 'Plus Jakarta Sans'", color: kit.buttonInk, background: kit.button, padding: "28px 48px", borderRadius: 999 }}>
                <span style={{ fontFamily: "Material Symbols Outlined", fontSize: 50, lineHeight: 1 }}>person_add</span>
                Follow {contact.instagram || "@yourhandle"}
              </div>
              <div style={{ font: "500 36px/1.4 'Plus Jakarta Sans'", color: kit.sub, textAlign: "center" }}>
                DM us there, or email
                <div style={{ font: "700 34px 'JetBrains Mono'", color: kit.ink }}>{contact.email || "you@example.com"}</div>
              </div>
            </>
          ) : (
            <>
              <div style={{ font: "700 44px/1 'Plus Jakarta Sans'", color: kit.buttonInk, background: kit.button, padding: "30px 56px", borderRadius: 999 }}>{ctaText} →</div>
              <div style={{ font: "700 34px 'JetBrains Mono'", letterSpacing: "1px", color: kit.sub }}>{END_CARD.url}</div>
            </>
          )}
        </div>
        {END_CARD.soon && (
          <div style={{ marginTop: 60, display: "flex", alignItems: "center", gap: 20, padding: "24px 36px 24px 28px", borderRadius: 28, background: kit.card, border: `1px solid ${kit.cardBorder}`, opacity: soon, transform: `translateY(${(1 - soon) * 24}px)` }}>
            <span style={{ fontFamily: "Material Symbols Outlined", fontSize: 54, color: kit.ink, lineHeight: 1 }}>sports_esports</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ font: "700 22px/1 'JetBrains Mono'", letterSpacing: "3px", textTransform: "uppercase", color: kit.sub }}>{END_CARD.soonLabel}</span>
              <span style={{ font: "700 34px/1.3 'Plus Jakarta Sans'", color: kit.ink }}>{END_CARD.soon}</span>
            </span>
          </div>
        )}
        {aiVoice && (
          <div style={{ marginTop: 36, font: "700 22px 'JetBrains Mono'", letterSpacing: "3px", color: kit.sub, opacity: soon }}>VOICE MADE WITH AI</div>
        )}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 0 }}>
      <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -12}deg)`, filter: `drop-shadow(0 30px 60px ${ACCENT}88)` }}>
        <LogoMark size={220} />
      </div>
      <div style={{ marginTop: 48, opacity: word, transform: `translateY(${(1 - word) * 20}px)` }}>
        <Wordmark size={84} />
      </div>
      <div
        style={{
          marginTop: 56, maxWidth: 900, textAlign: "center", font: "800 68px/1.15 Unbounded, sans-serif", letterSpacing: "-.02em",
          color: "#F3F4F8", opacity: head, transform: `translateY(${(1 - head) * 30}px)`,
        }}
      >
        {parts[0]}
        <span style={{ color: "#fff", background: ACCENT, padding: "0 14px 4px", borderRadius: 14, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{parts[1]}</span>
        {parts[2]}
      </div>
      <div style={{ marginTop: 64, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transform: `scale(${cta})`, opacity: Math.min(1, cta) }}>
        {contact ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 16, font: "800 44px/1 'Plus Jakarta Sans'", color: "#fff", background: ACCENT, padding: "28px 48px", borderRadius: 999, boxShadow: `0 24px 60px -14px ${ACCENT}` }}>
              <span style={{ fontFamily: "Material Symbols Outlined", fontSize: 52, lineHeight: 1 }}>person_add</span>
              Follow {contact.instagram || "@yourhandle"}
            </div>
            <div style={{ font: "600 36px/1.5 'Plus Jakarta Sans'", color: "#A3A6B8", textAlign: "center" }}>
              DM us there, or email
              <div style={{ font: "600 38px 'JetBrains Mono'", color: "#F3F4F8" }}>{contact.email || "you@example.com"}</div>
            </div>
          </>
        ) : (
          <>
            <div style={{ font: "800 46px/1 'Plus Jakarta Sans'", color: "#fff", background: ACCENT, padding: "30px 56px", borderRadius: 999, boxShadow: `0 24px 60px -14px ${ACCENT}` }}>
              {ctaText} →
            </div>
            <div style={{ font: "600 40px 'JetBrains Mono'", color: "#A3A6B8" }}>{END_CARD.url}</div>
          </>
        )}
      </div>
      {END_CARD.soon && (
        <div
          style={{
            marginTop: 70, display: "flex", alignItems: "center", gap: 18, padding: "18px 28px 18px 20px", borderRadius: 22,
            background: "rgba(255,214,10,.1)", border: "2px solid rgba(255,214,10,.55)",
            opacity: soon, transform: `translateY(${(1 - soon) * 24}px)`,
          }}
        >
          <span style={{ fontFamily: "Material Symbols Outlined", fontSize: 54, color: "#FFD60A", lineHeight: 1 }}>sports_esports</span>
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ font: "700 22px 'JetBrains Mono'", letterSpacing: ".1em", textTransform: "uppercase", color: "#FFD60A" }}>{END_CARD.soonLabel}</span>
            <span style={{ font: "700 34px 'Plus Jakarta Sans'", color: "#F3F4F8" }}>{END_CARD.soon}</span>
          </span>
        </div>
      )}
      {aiVoice && (
        <div style={{ marginTop: 40, font: "500 24px 'JetBrains Mono'", letterSpacing: ".06em", color: "#7A7E93", opacity: soon }}>
          VOICE MADE WITH AI
        </div>
      )}
    </AbsoluteFill>
  );
};
