// The daily Story images (1080×1920, stills): one feature each and the ask to follow @pitcrew_app, a different design
// every day. Built to the brand kit (tests/Pit-Crew-Brand-Kit.pdf): four colours (red #E5002B, black #111011, beige
// #EDE8DF, white), the red glow, dark and light alternating, logo 66 px + "PIT CREW" (Unbounded 700, 40 px), pill tags
// (JetBrains Mono 700, 25 px, 3 px border), headlines Unbounded 700 with one red highlight block, lead Jakarta 500
// muted, CTA line Jakarta 700 34 px with 🏁, curly apostrophes. Thumbnails and the playing Short are drawn in the
// brand's colours here (BrandColours). Text stays out of Instagram's top 250 px and bottom 340 px; the empty space under
// the CTA line is for Instagram's Mention sticker, added when posting.
import React from "react";
import { AbsoluteFill } from "remotion";
import "../fonts";
import "../app-css/app.css";
import "../local.css";
import { LogoMark } from "../components/Logo";
import { Device } from "../components/Device";
import { Shell, Ms } from "../screens/Shell";
import { HookBox, ReviewPage } from "../screens/Review";
import { TOKENS } from "../screens/Editor";
import { ShortFrame } from "../components/ShortFrame";
import { BrandColours, Thumb } from "../components/Thumb";
import { SHORTS } from "../sampleData";
import { THEMES, Theme } from "./themes";
import images from "./images.json";

type Day = { day: number; feature: string; theme: string; tag: string; headline: [string, string]; line: string };
const CFG = images as unknown as { handle: string; reason: string; share: string; days: Day[] };
export const IMAGE_DAYS = CFG.days;
const TOP = 270; // below Instagram's top bar (the kit: keep text out of the top 250)
const RED = "#E5002B";
const MONO = "'JetBrains Mono', monospace";

// ---- shared pieces (brand kit sizes)

// header: logo 66 px, 22 px gap, wordmark; pill tag on the right
const Brand: React.FC<{ th: Theme; tag?: string }> = ({ th, tag }) => (
  <div style={{ position: "absolute", left: 88, right: 88, top: TOP, height: 66, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <LogoMark size={66} />
      <span style={{ font: "700 40px/1 Unbounded, sans-serif", letterSpacing: ".5px", color: th.ink }}>PIT CREW</span>
    </div>
    {tag && (
      <span style={{ font: `700 25px/1 ${MONO}`, letterSpacing: "3.5px", textTransform: "uppercase", color: th.ink, border: `3px solid ${th.ink}`, padding: "15px 26px", borderRadius: 999 }}>
        {tag}
      </span>
    )}
  </div>
);

// headline: Unbounded 700, line height 1.32 with the highlight; one red block (radius 22, padding 2 / 26 / 12 / 22)
const Head: React.FC<{ th: Theme; d: Day; size: number; style?: React.CSSProperties }> = ({ th, d, size, style }) => {
  const [text, hi] = d.headline;
  const i = text.toLowerCase().indexOf(hi.toLowerCase());
  const [a, b, c] = i < 0 ? [text, "", ""] : [text.slice(0, i), text.slice(i, i + hi.length), text.slice(i + hi.length)];
  return (
    <div style={{ position: "absolute", font: `700 ${size}px/1.32 Unbounded, sans-serif`, letterSpacing: size >= 88 ? "-2px" : "-1px", color: th.ink, ...style }}>
      {a}
      <span style={{ background: th.hiBg, color: th.hiInk, padding: "2px 26px 12px 22px", borderRadius: 22, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{b}</span>
      {c}
    </div>
  );
};

// lead: Jakarta 500, muted
const Line: React.FC<{ th: Theme; d: Day; style: React.CSSProperties; size?: number }> = ({ th, d, style, size = 40 }) => (
  <div style={{ position: "absolute", font: `500 ${size}px/1.4 'Plus Jakarta Sans', sans-serif`, color: th.sub, ...style }}>{d.line}</div>
);

// the CTA line (Jakarta 700 34, text colour), the empty space for the Mention sticker, and the footer line (muted)
const Follow: React.FC<{ th: Theme; top?: number }> = ({ th, top = 1330 }) => (
  <>
    <div style={{ position: "absolute", left: 88, right: 88, top, textAlign: "center", font: "700 34px/1.3 'Plus Jakarta Sans', sans-serif", color: th.ink }}>
      {CFG.reason}
    </div>
    <div style={{ position: "absolute", left: 88, right: 88, top: 1546, textAlign: "center", font: "700 28px/1 'Plus Jakarta Sans', sans-serif", color: th.sub }}>
      {CFG.share}
    </div>
  </>
);

// a card in the kit's fill and border
const card = (th: Theme): React.CSSProperties => ({ background: th.card, border: `1px solid ${th.cardBorder}`, borderRadius: 28 });

// the app's own colours that fall outside the kit (yellow "selected", green "good", the red gradient) mapped onto it
const BRAND_VARS = (th: Theme) => ({ "--cap-line": th.ink, "--cap": th.ink, "--cap-soft": "transparent", "--good": th.ink, "--good-soft": "transparent",
  "--primary": RED, "--primary-hover": RED, "--grad-red": RED, "--primary-text": RED } as React.CSSProperties);

// one real UI card shown big without a device frame, in the app's own light or dark theme
const Panel: React.FC<{ th: Theme; w: number; scale: number; x?: number; y: number; rotate?: number; children: React.ReactNode }> = ({ th, w, scale, x = 540, y, rotate = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${scale})` }}>
    <div className="pc-app" data-theme={th.device} style={{ width: w, background: "transparent", overflow: "visible", ...BRAND_VARS(th) }}>
      <div style={{ ...card(th), borderRadius: 22, padding: 18 }}>{children}</div>
    </div>
  </div>
);

// the hook check's verdicts, in the palette: red for the made-up one, the text colour for the true one
const Verdict: React.FC<{ th: Theme; bad?: boolean; text: string }> = ({ th, bad, text }) => (
  <span style={{ position: "absolute", right: 8, top: 7, display: "inline-flex", alignItems: "center", gap: 4, font: `700 10.5px/1 ${MONO}`, letterSpacing: ".06em", textTransform: "uppercase",
    padding: "4px 8px", borderRadius: 999, color: bad ? "#FFFFFF" : th.ink, background: bad ? RED : "transparent", border: bad ? "none" : `1.5px solid ${th.ink}` }}>
    <Ms i={bad ? "block" : "check"} style={{ fontSize: 13 }} />{text}
  </span>
);

// ---- the seven designs

const LAYOUT: Record<number, React.FC<{ th: Theme; d: Day }>> = {
  // 1 · light · the headline, the review page full of Shorts on a laptop
  1: ({ th, d }) => (
    <>
      <Brand th={th} tag={d.tag} />
      <Head th={th} d={d} size={80} style={{ left: 88, right: 88, top: 395 }} />
      <Line th={th} d={d} style={{ left: 88, right: 88, top: 736 }} size={38} />
      <Device kind="laptop" t={0} fps={30} enterAt={-5} stageY={1064} theme={th.device} shots={[{ t: 0, z: 0.66 }]}>
        <Shell active="drafts"><ReviewPage tileP={() => 1} picked={new Set([1, 2, 4])} /></Shell>
      </Device>
      <Follow th={th} />
    </>
  ),

  // 2 · dark · a fact-check: the hook card first, a red NEVER SAID stamp on the made-up hook, the headline under it
  2: ({ th, d }) => (
    <>
      <Brand th={th} tag={d.tag} />
      <Panel th={th} w={600} scale={1.12} y={610} rotate={-2}>
        <HookBox
          now="$2,000 for 48 hours. Worth it?"
          editing
          input="$2,000 for 48 hours. Worth it?"
          opts={[
            { id: "bad", key: "story", checked: false, style: { outline: `2px solid ${RED}`, borderRadius: 9 },
              text: <>I spent <s style={{ color: RED }}>$5,000</s> in one weekend</>, extra: <Verdict th={th} bad text="Never said" /> },
            { id: "good", key: "bold", checked: true, style: { outline: `2px solid ${th.ink}`, borderRadius: 9 },
              text: <><b>$2,000</b> for 48 hours. Worth it?</>, extra: <Verdict th={th} text="Said at 12:41" /> },
          ]}
        />
      </Panel>
      <div style={{ position: "absolute", left: 190, top: 482, transform: "rotate(-7deg)", border: `6px solid ${RED}`, borderRadius: 14, padding: "8px 20px",
        font: "700 46px/1 Unbounded, sans-serif", letterSpacing: "2px", color: RED, background: "rgba(17,16,17,.85)" }}>
        NEVER SAID
      </div>
      <Head th={th} d={d} size={66} style={{ left: 88, right: 88, top: 890 }} />
      <Line th={th} d={d} style={{ left: 88, right: 88, top: 1210 }} size={36} />
      <Follow th={th} top={1350} />
    </>
  ),

  // 3 · light · two columns: the headline stacked on the left, a tall phone with captions on the right
  3: ({ th, d }) => (
    <>
      <Brand th={th} tag={d.tag} />
      <Head th={th} d={d} size={66} style={{ left: 88, width: 480, top: 410 }} />
      <Line th={th} d={d} style={{ left: 88, width: 460, top: 930 }} size={34} />
      <div style={{ position: "absolute", left: 88, top: 1150, display: "flex", gap: 14 }}>
        {[["Clean", "the best view", false], ["Pop", "THE BEST VIEW", true]].map(([n, smp, on]) => (
          <div key={n as string} style={{ background: "#111011", borderRadius: 16, padding: "14px 18px", textAlign: "center", outline: on ? `3px solid ${RED}` : "none" }}>
            <div style={{ font: n === "Pop" ? "700 22px Unbounded" : "700 22px 'Plus Jakarta Sans'", color: "#fff" }}>
              {(smp as string).split(" ").map((w, i) => <span key={i} style={{ color: i === 1 ? RED : "#fff" }}>{(i ? " " : "") + w}</span>)}
            </div>
            <div style={{ marginTop: 6, font: "700 18px 'Plus Jakarta Sans'", color: "#A5A4A5" }}>{n as string}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 610, top: 400, width: 390, height: 693, borderRadius: 44, overflow: "hidden", transform: "rotate(4deg)",
        border: "10px solid #111011", boxShadow: "0 30px 60px rgba(0,0,0,.4)" }}>
        <ShortFrame scenery="aurora" t={0.6} words="we waited three nights" hi="three" look="pop" scale={1.25} />
      </div>
      <Follow th={th} top={1340} />
    </>
  ),

  // 4 · dark · all type: the transcript itself, big, with the ums and pauses struck out in red
  4: ({ th, d }) => (
    <>
      <Brand th={th} tag={d.tag} />
      <Head th={th} d={d} size={88} style={{ left: 88, right: 88, top: 400 }} />
      <div style={{ position: "absolute", left: 88, right: 88, top: 690, font: "500 50px/1.45 'Plus Jakarta Sans', sans-serif", color: th.ink }}>
        {TOKENS.map((x, i) =>
          typeof x === "number" ? (
            <span key={i} style={{ font: `700 32px ${MONO}`, color: RED, border: `3px solid ${RED}`, borderRadius: 10, padding: "0 10px", margin: "0 8px", textDecoration: "line-through" }}>{x.toFixed(1)}s</span>
          ) : Array.isArray(x) ? (
            <span key={i} style={{ color: RED, textDecoration: `line-through 6px ${RED}` }}>{x[0]} </span>
          ) : (
            <span key={i}>{x} </span>
          ),
        )}
      </div>
      <div style={{ position: "absolute", left: 88, right: 88, top: 1120, display: "flex", alignItems: "baseline", gap: 22, font: `700 72px ${MONO}`, color: th.ink }}>
        <span style={{ color: th.sub, textDecoration: "line-through" }}>0:44</span>
        <span style={{ color: RED }}>→</span>
        <span>0:39</span>
      </div>
      <Line th={th} d={d} style={{ left: 88, right: 88, top: 1222 }} size={34} />
      <Follow th={th} top={1350} />
    </>
  ),

  // 5 · light · a wide shot across the whole image, the tall frame on the person, the Short over the corner
  5: ({ th, d }) => {
    const H = 540, fw = Math.round(H * 9 / 16), fx = Math.round(1080 * 0.3 - fw / 2);
    return (
      <>
        <Brand th={th} tag={d.tag} />
        <div style={{ position: "absolute", left: 0, top: 380, width: 1080, height: H, overflow: "hidden" }}>
          <Thumb scenery="aurora" wide caption=" " t={0.6} />
          <div style={{ position: "absolute", left: fx, top: 0, width: fw, height: H, border: "6px dashed #fff", boxShadow: "0 0 0 2000px rgba(17,16,17,.5)" }} />
          <div style={{ position: "absolute", right: 28, top: 20, font: `700 28px ${MONO}`, color: "#fff" }}>16:9</div>
          <div style={{ position: "absolute", left: fx + 16, top: 18, font: `700 25px ${MONO}`, color: "#fff" }}>9:16</div>
        </div>
        <div style={{ position: "absolute", left: 780, top: 800, width: 240, height: 427, borderRadius: 26, overflow: "hidden", transform: "rotate(5deg)", border: "8px solid #fff", boxShadow: "0 30px 60px rgba(0,0,0,.35)" }}>
          <ShortFrame scenery="aurora" t={0.6} words="three nights" hi="three" pan={-0.55} zoom={1.1} scale={0.8} />
        </div>
        <Head th={th} d={d} size={60} style={{ left: 88, width: 650, top: 950 }} />
        <Line th={th} d={d} style={{ left: 88, width: 640, top: 1205 }} size={30} />
        <Follow th={th} top={1360} />
      </>
    );
  },

  // 6 · dark · a calendar card: post one now, schedule the rest of the week
  6: ({ th, d }) => (
    <>
      <Brand th={th} tag={d.tag} />
      <Head th={th} d={d} size={66} style={{ left: 88, right: 88, top: 400 }} />
      <Line th={th} d={d} style={{ left: 88, right: 88, top: 640 }} size={34} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 790, ...card(th), padding: "22px 18px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, padding: "0 6px" }}>
          <span style={{ font: "700 30px Unbounded", color: th.ink }}>This week</span>
          <span style={{ font: `700 22px ${MONO}`, letterSpacing: "2px", color: th.sub }}>YOUTUBE · INSTAGRAM</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day, i) => {
            const s = SHORTS[i % SHORTS.length];
            return (
              <div key={day} style={{ background: "#111011", borderRadius: 16, padding: "10px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, border: i === 0 ? `3px solid ${RED}` : `1px solid ${th.cardBorder}` }}>
                <span style={{ font: `700 18px ${MONO}`, color: th.sub }}>{day}</span>
                <span style={{ font: "700 30px Unbounded", color: th.ink }}>{i + 1}</span>
                <div style={{ position: "relative", width: "100%", aspectRatio: "9 / 16", borderRadius: 10, overflow: "hidden" }}>
                  <Thumb scenery={s.scenery} line1={s.line1} line2={s.line2} accentIdx={i} />
                </div>
                <span style={{ font: `700 15px ${MONO}`, letterSpacing: "1px", color: i === 0 ? "#FFFFFF" : th.sub, background: i === 0 ? RED : "transparent", padding: "4px 6px", borderRadius: 6 }}>
                  {i === 0 ? "POSTED" : "SCHEDULED"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <Follow th={th} top={1350} />
    </>
  ),

  // 7 · light · one big number (a clip's first week), then YouTube vs Instagram for every clip
  7: ({ th, d }) => {
    const max = Math.max(...SHORTS.map((s) => Math.max(s.first7.youtube, s.first7.instagram)));
    return (
      <>
        <Brand th={th} tag={d.tag} />
        <Head th={th} d={d} size={66} style={{ left: 88, right: 88, top: 400 }} />
        <Line th={th} d={d} style={{ left: 88, right: 88, top: 600 }} size={34} />
        <div style={{ position: "absolute", left: 88, right: 88, top: 730, font: "700 160px/1 Unbounded, sans-serif", letterSpacing: "-4px", color: th.ink }}>
          26,800
        </div>
        <div style={{ position: "absolute", left: 92, right: 88, top: 905, font: "500 30px/1.3 'Plus Jakarta Sans'", color: th.sub }}>
          views in week one on YouTube · “What 48 hours in Iceland really cost”
        </div>
        <div style={{ position: "absolute", left: 88, right: 88, top: 990, height: 270, display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: `3px solid ${th.ink}` }}>
          {SHORTS.map((s, i) => (
            <div key={s.idx} style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <i style={{ width: 44, height: (s.first7.youtube / max) * 250, background: RED, borderRadius: "8px 8px 0 0", outline: i === 1 ? `4px solid ${th.ink}` : "none", outlineOffset: 2 }} />
              <i style={{ width: 44, height: (s.first7.instagram / max) * 250, background: th.ink, borderRadius: "8px 8px 0 0" }} />
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 88, right: 88, top: 1282, display: "flex", gap: 30, font: "700 26px 'Plus Jakarta Sans'", color: th.ink }}>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}><i style={{ width: 22, height: 22, borderRadius: 6, background: RED }} />YouTube</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}><i style={{ width: 22, height: 22, borderRadius: 6, background: th.ink }} />Instagram</span>
          <span style={{ color: th.sub, fontWeight: 500 }}>first 7 days of 6 clips</span>
        </div>
        <Follow th={th} top={1370} />
      </>
    );
  },
};

export const Poster: React.FC<{ day: number }> = ({ day }) => {
  const d = IMAGE_DAYS.find((x) => x.day === day) ?? IMAGE_DAYS[0];
  const th = THEMES[d.theme];
  const Layout = LAYOUT[d.day] ?? LAYOUT[1];
  return (
    <BrandColours.Provider value>
      <AbsoluteFill style={{ background: th.background, fontFamily: "'Plus Jakarta Sans', sans-serif", overflow: "hidden" }}>
        <Layout th={th} d={d} />
      </AbsoluteFill>
    </BrandColours.Provider>
  );
};
