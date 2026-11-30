// The Pit Crew logo (three rising slanted bars on a red tile), same drawing as the app's sidebar and docs/logo.svg.
import React, { useId } from "react";
import { useKit } from "../kit";

export const LogoMark: React.FC<{ size: number }> = ({ size }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-label="Pit Crew">
      <defs>
        <linearGradient id={`pcRed${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF3358" />
          <stop offset="1" stopColor="#B3001F" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="8" fill={`url(#pcRed${id})`} />
      <rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="none" stroke="#fff" strokeOpacity=".18" />
      <g transform="translate(16 16) skewX(-14) translate(-16 -16)" fill="#fff">
        <rect x="8.6" y="17" width="4.4" height="7.5" rx="1.1" opacity=".55" />
        <rect x="14.3" y="12.5" width="4.4" height="12" rx="1.1" opacity=".8" />
        <rect x="20" y="7.5" width="4.4" height="17" rx="1.1" />
      </g>
    </svg>
  );
};

export const Wordmark: React.FC<{ size: number }> = ({ size }) => {
  const kit = useKit();
  // the kit: "PIT CREW", Unbounded 700, +0.5 px at 40 px, all in the text colour
  if (kit) return <span style={{ font: `700 ${size}px/1 Unbounded, sans-serif`, letterSpacing: `${(size / 40) * 0.5}px`, color: kit.ink, whiteSpace: "nowrap" }}>PIT CREW</span>;
  return (
  <span
    style={{
      font: `700 ${size}px/1 Unbounded, sans-serif`,
      letterSpacing: ".06em",
      textTransform: "uppercase",
      color: "#F3F4F8",
      display: "inline-flex",
      gap: ".34em",
      whiteSpace: "nowrap",
    }}
  >
    Pit<span style={{ color: "#FF5470" }}>Crew</span>
  </span>
  );
};

export const Logo: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.32 }}>
    <LogoMark size={size} />
    <Wordmark size={size * 0.46} />
  </div>
);
