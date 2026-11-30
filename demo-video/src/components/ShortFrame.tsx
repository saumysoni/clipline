// A Short as it plays: the drawn picture (Fill, or Split = two views stacked), burned-in captions in the chosen
// preset's look ("bold" = the default Bold yellow, "pop" = the Pop preset: bigger, green spoken word that grows,
// "clean" = the Clean preset: sentence case, lighter) and optional on-screen text. pan / zoom move the Fill frame
// (Reframe: Follow the speaker, Auto layout, a drag).
import React, { useContext } from "react";
import { SCENERY } from "../sampleData";
import { BrandColours, Thumb } from "./Thumb";

type Props = {
  scenery: keyof typeof SCENERY;
  t: number;
  words: string;
  hi: string;
  look?: "bold" | "pop" | "clean";
  pan?: number; // -1..1: the frame moved left / right over the wide picture
  zoom?: number; // 1 = as it is
  split?: number; // 0 = Fill, 1 = Split (in between while it changes)
  text?: { label: string; p: number };
  scale?: number; // caption size, relative to a 300 px wide frame
};

export const ShortFrame: React.FC<Props> = ({ scenery, t, words, hi, look = "bold", split = 0, text, scale = 1, pan = 0, zoom = 1 }) => {
  const pop = look === "pop";
  const brand = useContext(BrandColours);
  const clean = look === "clean";
  const base = (pop ? 26 : clean ? 19 : 21) * scale;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${100 - split * 50}%` }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${pan * 14}%) scale(${zoom * (1 + Math.abs(pan) * 0.3)})` }}>
          <Thumb scenery={scenery} caption=" " t={t} />
        </div>
      </div>
      {split > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${split * 50}%`, borderTop: "2px solid #000" }}>
          <Thumb scenery="lagoon" caption=" " t={t} wide />
        </div>
      )}
      <div
        style={{
          position: "absolute", left: "6%", right: "6%", top: split > 0.5 ? "44%" : "66%", textAlign: "center",
          font: clean ? `800 ${base}px/1.2 'Plus Jakarta Sans', sans-serif` : `800 ${base}px/1.15 Unbounded, sans-serif`,
          textTransform: clean ? "none" : "uppercase", letterSpacing: pop ? "0" : "-.01em",
          transform: pop ? "rotate(-2deg)" : "none",
        }}
      >
        {words.split(" ").map((w, i) => {
          const on = w.replace(/[^\w$,]/g, "").toLowerCase() === hi.toLowerCase();
          return (
            <span
              key={i}
              style={{
                display: "inline-block", margin: `0 ${base * (pop ? 0.26 : 0.14)}px`,
                color: on ? (brand ? "#E5002B" : pop ? "#3DDC84" : "#FFD60A") : "#fff",
                transform: on && pop ? "scale(1.22)" : "none",
                WebkitTextStroke: `${(pop ? 2.4 : clean ? 0.6 : 1.8) * scale}px #000`, paintOrder: "stroke fill",
                textShadow: `0 ${3 * scale}px ${6 * scale}px rgba(0,0,0,.6)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      {text && text.p > 0 && (
        <div
          style={{
            position: "absolute", left: "50%", top: "14%", transform: `translate(-50%,0) scale(${text.p})`, opacity: Math.min(1, text.p),
            font: `800 ${24 * scale}px/1 Unbounded, sans-serif`, color: brand ? "#FFFFFF" : "#1A1500", background: brand ? "#E5002B" : "#FFD60A",
            padding: `${8 * scale}px ${12 * scale}px`, borderRadius: 8 * scale, whiteSpace: "nowrap",
          }}
        >
          {text.label}
        </div>
      )}
    </div>
  );
};
