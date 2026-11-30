// A drawn stand-in for a Short's thumbnail or frame (no photos): sky, mountains, a glow and the two-line headline
// in the style of the app's "Frame" look. Scales to whatever box it's in (an SVG).
import React, { createContext, useContext, useId } from "react";
import { SCENERY, Scenery } from "../sampleData";

// Inside the brand-kit images (src/images/), thumbnails are drawn in the brand's colours only: black, red, white.
export const BrandColours = createContext(false);
const BRAND_SCENE: Scenery = { sky: ["#111011", "#3a0a14", "#8a0a22"], ground: "#1F1E1F", glow: "#E5002B" };

const ACCENTS = ["#FFD60A", "#5CFFC4", "#FF5470", "#8FD3FF", "#FFB454", "#C6A8FF"];

type Props = {
  scenery: keyof typeof SCENERY;
  line1?: string;
  line2?: string;
  wide?: boolean;
  accentIdx?: number;
  duotone?: boolean;
  caption?: string; // a burned-in caption line instead of the headline (the Short playing)
  captionHi?: string;
  t?: number; // drifts the aurora / light a little
};

export const Thumb: React.FC<Props> = ({ scenery, line1, line2, wide, accentIdx = 0, duotone, caption, captionHi, t = 0 }) => {
  const id = useId().replace(/:/g, "");
  const brand = useContext(BrandColours);
  const s: Scenery = brand ? BRAND_SCENE : SCENERY[scenery];
  const W = wide ? 160 : 90, H = wide ? 90 : 160;
  const accent = brand ? (accentIdx % 2 ? "#FFFFFF" : "#E5002B") : ACCENTS[accentIdx % ACCENTS.length];
  const g = H * 0.62; // horizon
  const peaks = wide
    ? `0,${g} 18,${g - 18} 34,${g - 6} 58,${g - 30} 80,${g - 10} 104,${g - 24} 130,${g - 4} 160,${g - 16} 160,${H} 0,${H}`
    : `0,${g} 14,${g - 14} 30,${g - 4} 48,${g - 26} 66,${g - 8} 90,${g - 18} 90,${H} 0,${H}`;
  const near = wide
    ? `0,${g + 14} 40,${g + 2} 76,${g + 12} 120,${g} 160,${g + 10} 160,${H} 0,${H}`
    : `0,${g + 14} 26,${g + 4} 52,${g + 12} 90,${g + 2} 90,${H} 0,${H}`;
  const fs = wide ? 15 : 13;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.sky[0]} />
          <stop offset=".55" stopColor={s.sky[1]} />
          <stop offset="1" stopColor={s.sky[2]} />
        </linearGradient>
        <radialGradient id={`glow${id}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor={s.glow} stopOpacity=".75" />
          <stop offset="1" stopColor={s.glow} stopOpacity="0" />
        </radialGradient>
        <filter id={`blur${id}`}><feGaussianBlur stdDeviation="3" /></filter>
        <linearGradient id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".7" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky${id})`} />
      {scenery === "aurora" && (
        <path
          d={`M-10 ${g - 40 + Math.sin(t) * 3} C ${W * 0.3} ${g - 70}, ${W * 0.6} ${g - 10}, ${W + 10} ${g - 52 + Math.cos(t) * 3}`}
          stroke={s.glow} strokeWidth={wide ? 14 : 12} fill="none" opacity=".7" filter={`url(#blur${id})`}
        />
      )}
      <ellipse cx={W * 0.62} cy={g - 8} rx={W * 0.35} ry={H * 0.16} fill={`url(#glow${id})`} />
      <polygon points={peaks} fill={s.ground} opacity=".85" />
      <polygon points={near} fill="#06080b" />
      {/* a person: head and shoulders */}
      <g fill="#05060a" opacity=".95">
        <circle cx={W * (wide ? 0.3 : 0.5)} cy={g - (wide ? 2 : 6)} r={wide ? 7 : 8} />
        <path d={`M ${W * (wide ? 0.3 : 0.5) - (wide ? 15 : 17)} ${H} Q ${W * (wide ? 0.3 : 0.5)} ${g - (wide ? 4 : 10)} ${W * (wide ? 0.3 : 0.5) + (wide ? 15 : 17)} ${H} Z`} />
      </g>
      <rect width={W} height={H} fill={`url(#fade${id})`} />
      {duotone && <rect width={W} height={H} fill={accent} opacity=".6" style={{ mixBlendMode: "color" }} />}
      {caption ? (
        <text x={W / 2} y={H * 0.72} textAnchor="middle" fontFamily="Montserrat, Unbounded, sans-serif" fontWeight={800} fontSize={wide ? 8 : 7.4} letterSpacing=".02em" stroke="#000" strokeWidth=".9" paintOrder="stroke">
          {caption.split(" ").map((w, i) => (
            <tspan key={i} fill={w.replace(/[^\w$,]/g, "").toLowerCase() === (captionHi || "").toLowerCase() ? (brand ? "#E5002B" : "#FFD60A") : "#fff"}>{(i ? " " : "") + w.toUpperCase()}</tspan>
          ))}
        </text>
      ) : (
        <g fontFamily="Unbounded, sans-serif" fontWeight={800} textAnchor="middle" letterSpacing="-.02em">
          {line1 && (
            <text x={wide ? W * 0.64 : W / 2} y={wide ? H * 0.4 : H * 0.2} fontSize={fs} fill="#fff" stroke="#000" strokeWidth="1" paintOrder="stroke">{line1}</text>
          )}
          {line2 && (
            <text x={wide ? W * 0.64 : W / 2} y={wide ? H * 0.4 + fs * 1.1 : H * 0.2 + fs * 1.1} fontSize={fs} fill={accent} stroke="#000" strokeWidth="1" paintOrder="stroke">{line2}</text>
          )}
        </g>
      )}
      {!caption && <rect x="1.2" y="1.2" width={W - 2.4} height={H - 2.4} fill="none" stroke={accent} strokeWidth="1.2" opacity=".85" />}
    </svg>
  );
};
