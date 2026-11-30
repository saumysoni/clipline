// Screen 12, the editor (static/sections/editor.html, js/editor.js): the bar with Undo / Redo, the tool rail
// (ED_TOOLS), the player and timeline, and the tool panel: AI Edit (js/ai-edit.js), Captions presets
// (js/captions.js, pipeline/captions.py PRESETS) and Reframe layouts (js/reframe.js). The timeline's video row is
// Twick's in the app (editor-app/); here it's drawn.
import React, { useContext } from "react";
import { BrandColours } from "../components/Thumb";
import { ShortFrame } from "../components/ShortFrame";
import { Ms } from "./Shell";

export type EdTool = "details" | "ai" | "captions" | "reframe" | "trim" | "text";

const TOOLS: ({ id: EdTool | "audio" | "thumb"; icon: string; name: string; sub: string; soon?: boolean } | null)[] = [
  { id: "details", icon: "edit_note", name: "Details", sub: "Title, hook, thumbnail, hashtags" },
  { id: "ai", icon: "auto_awesome", name: "AI Edit", sub: "Pauses, fillers, transcript" },
  { id: "captions", icon: "closed_caption", name: "Captions", sub: "Words, style, timing" },
  { id: "reframe", icon: "crop", name: "Reframe", sub: "Keep the subject in frame" },
  { id: "trim", icon: "content_cut", name: "Trim", sub: "Cut a part, change the ends" },
  null,
  { id: "text", icon: "title", name: "Text & Overlays", sub: "Titles and key words" },
  { id: "audio", icon: "graphic_eq", name: "Audio", sub: "Voice, volume, music", soon: true },
  { id: "thumb", icon: "image", name: "Thumbnail", sub: "Cover and headline", soon: true },
];

// The Short's words: [text, filler?] or a pause in seconds
export const TOKENS: (string | number | [string, true])[] = [
  "So", ["um,", true], "the", "whole", "trip,", ["uh,", true], "flights", "included,", 0.9, "cost", "us", ["like,", true],
  "$2,000.", 1.2, "For", "two", "days.", ["Um,", true], "worth", "it?",
];

// presets as the app lists them (name, font look, text colour, spoken-word colour, capitals)
const PRESETS: [string, string, string, string, boolean][] = [
  ["bold", "Bold", "#FFFFFF", "#FFD60A", true],
  ["clean", "Clean", "#FFFFFF", "#FFD60A", false],
  ["boxed", "Boxed", "#FFFFFF", "#FFD60A", false],
  ["pop", "Pop", "#FFFFFF", "#3DDC84", true],
  ["cinema", "Cinema", "#FFFFFF", "#FF5C5C", true],
  ["minimal", "Minimal", "#FFFFFF", "#FFFFFF", false],
];

export const EditorPage: React.FC<{
  t: number;
  tool: EdTool;
  cut: number; // 0..1: filler words cut (and long pauses, unless cutPause says otherwise)
  cutPause?: number; // 0..1: long pauses cut (none = with the filler words)
  cutWord?: number; // 0..1: one word cut straight from the transcript ("So")
  trimEnd?: number; // 0..1: the Short's end pulled in on the timeline (Trim)
  capEdit?: { line: number; text: string } | null; // a caption line being typed on the timeline
  rfOn?: "follow" | "auto" | ""; // Reframe's smart button that's on
  capScale?: number; // the captions' size (1 = the preset's)
  capFirst?: string; // the first caption line's words (e.g. as heard, before a fix)
  pan?: number;
  zoom?: number;
  look: "bold" | "pop" | "clean";
  split: number;
  layout: "fill" | "split";
  words: [string, string];
  changes: number;
  state: string;
  ring: number | null;
}> = ({ t, tool, cut, cutPause, cutWord = 0, trimEnd = 0, capEdit = null, rfOn = "", pan = 0, zoom = 1, capScale = 1, capFirst = "SO THE WHOLE TRIP", look, split, layout, words, changes, state, ring }) => {
  const brand = useContext(BrandColours); // a Story in the brand kit: red for every highlight, no blue film
  const hiOf = (c: string) => (brand && c !== "#FFFFFF" ? "#E5002B" : c);
  const film = brand ? ["#3a0a14", "#111011"] : ["#1c4f73", "#07131f"];
  const cutOn = cut > 0.5;
  const pauseCut = cutPause ?? cut;
  const pauseOn = pauseCut > 0.5;
  // the video row: one part before the cuts, five after (the cut bits shrink away)
  // c: 1 = filler words, 2 = a long pause, 3 = the word cut by hand, 4 = the end pulled in by Trim
  const parts = [[0, 0.03, 3], [0.03, 0.07], [0.07, 0.1, 1], [0.1, 0.36], [0.36, 0.42, 2], [0.42, 0.62], [0.62, 0.68, 1], [0.68, 0.86],
    [0.86, 0.9, 2], [0.9, 0.93], [0.93, 1, 4]] as [number, number, number?][];
  const gone = (c?: number) => (c === 1 ? cut : c === 2 ? pauseCut : c === 3 ? cutWord : c === 4 ? trimEnd : 0);
  const total = parts.reduce((a, [x, y, c]) => a + (y - x) * (1 - gone(c)), 0);
  let x0 = 0;
  const len = Math.round(44 - 3 * cut - 2 * pauseCut - 0.5 * cutWord - 3 * trimEnd);
  return (
    <section id="s12">
      <div className="work wide">
        <header className="ed-bar" data-a="bar">
          <button type="button" className="iconbtn ed-back"><Ms i="arrow_back" /></button>
          <h1 className="ed-h1">Edit Short</h1>
          {ring != null && (
            <span className="ed-ring" role="progressbar">
              <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle className="v" cx="18" cy="18" r="15" pathLength={100} strokeDasharray={`${ring} 100`} /></svg>
            </span>
          )}
          <span className={"ed-state" + (changes ? " warn" : "")}>{state}</span>
          <span className="ed-hist" role="group">
            <button type="button" className="ghost sm" disabled={!changes && state !== "Saved"}><Ms i="undo" />Undo</button>
            <button type="button" className="ghost sm" disabled><Ms i="redo" />Redo</button>
          </span>
          <span className="ed-bar-sp" />
          <button type="button" className="ghost"><Ms i="download" />Export</button>
          <button type="button" className="primary">Finish<Ms i="arrow_forward" /></button>
        </header>
        <div className="ed-grid">
          <nav className="ed-rail" data-a="rail">
            {TOOLS.map((x, i) =>
              x ? (
                <button key={x.id} type="button" aria-pressed={x.id === tool} data-a={"tool-" + x.id}>
                  <Ms i={x.icon} />
                  <span><b>{x.name}{x.soon && <span className="tag" style={{ marginLeft: 6, padding: "2px 6px" }}>Soon</span>}</b><small>{x.sub}</small></span>
                </button>
              ) : (
                <hr key={"hr" + i} />
              ),
            )}
          </nav>
          <div className="ed-stage">
            <div className="ed-media" data-a="player">
              <span className="ed-blur" style={{ background: `radial-gradient(circle at 50% 40%, ${film[0]}, ${film[1]} 70%)` }} />
              <div style={{ position: "absolute", top: 14, bottom: 14, left: "50%", aspectRatio: "9 / 16", transform: "translateX(-50%)", borderRadius: 14, overflow: "hidden", boxShadow: "0 20px 50px -10px #000" }}>
                <ShortFrame scenery="lagoon" t={t} words={words[0]} hi={words[1]} look={look} split={split} pan={pan} zoom={zoom} scale={capScale} />
              </div>
              <div className="ed-view" role="group">
                <button type="button" aria-pressed="true"><Ms i="play_circle" />Short</button>
                <button type="button" aria-pressed="false"><Ms i="image" />Thumbnail</button>
              </div>
            </div>
            <div className="ed-tl" style={{ padding: "10px 12px 12px" }} data-a="timeline">
              <div className="ed-tl-bar">
                <button type="button" className="iconbtn"><Ms i="play_arrow" /></button>
                <span className="ed-time mono">0:12 / 0:{String(len).padStart(2, "0")}</span>
              </div>
              <div className="ed-tracks">
                <div className="ed-lab"><Ms i="movie" />Video</div>
                <div style={{ position: "relative", height: 46 }} data-a="vrow">
                  {parts.map(([a, b, c], i) => {
                    const w = ((b - a) * (1 - gone(c))) / total;
                    const left = x0;
                    x0 += w;
                    if (w < 0.002) return null;
                    return (
                      <div
                        key={i}
                        style={{
                          position: "absolute", left: `calc(${left * 100}% + 1px)`, width: `calc(${w * 100}% - 2px)`, top: 0, bottom: 0, borderRadius: 7,
                          background: c && gone(c) > 0 ? "var(--primary-soft)" : `repeating-linear-gradient(90deg,${film[0]} 0 36px,${film[1]} 36px 38px)`,
                          border: c && gone(c) > 0 ? "1px solid var(--primary-text)" : "1px solid rgba(255,255,255,.18)",
                        }}
                        data-a={i === parts.length - 1 ? "vend" : undefined}
                      />
                    );
                  })}
                </div>
                <div className="ed-lab"><Ms i="closed_caption" />Captions</div>
                <div className="ed-track ed-cap-track">
                  <div className="ed-cap-strip">
                    {[capFirst, "FLIGHTS INCLUDED", "COST US $2,000", "FOR TWO DAYS", "WORTH IT?"].map((l, i) => (
                      <button key={l} type="button" data-a={"cap" + i} className={"ed-cap-c" + (i === (capEdit ? capEdit.line : 2) ? " on" : "")}
                        style={capEdit && capEdit.line === i ? { outline: "2px solid var(--cap-line)", background: "var(--field)" } : undefined}>
                        <small>0:{String(i * 8 + 2).padStart(2, "0")}</small>
                        <span>{capEdit && capEdit.line === i ? <>{capEdit.text}<i style={{ display: "inline-block", width: 2, height: "1em", background: "var(--cap)", marginLeft: 1, verticalAlign: "-2px" }} /></> : l}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="ed-lab"><Ms i="graphic_eq" />Audio</div><div className="ed-track ed-soon">Audio tools are coming</div>
              </div>
            </div>
          </div>
          <aside className="ed-panel" data-a="panel" style={{ display: "flex", flexDirection: "column" }}>
            {tool === "ai" && (
              <div>
                <div className="ed-p-head"><Ms i="auto_awesome" /><h2>AI Edit</h2></div>
                <p className="ed-p-about">Cut pauses, filler words and slow parts, or let AI keep the best part. Nothing changes until you save.</p>
                <div className="ae-sum" role="status">
                  {len < 44 ? <>Now <b>0:44</b><Ms i="arrow_forward" /><b>0:{String(len).padStart(2, "0")}</b> after your edits <span className="ae-d">(−{44 - len} s)</span></> : <>This Short is <b>0:44</b> long</>}
                </div>
                <div className="ae-acts" style={{ marginTop: 10 }}>
                  <button type="button" className="ae-act"><Ms i="graphic_eq" /><span><b>Remove pauses</b><small>2 over 0.7 s</small></span></button>
                  <button type="button" className="ae-act" data-a="tighten"><Ms i="timer" /><span><b>Tighten pacing</b><small>Every pause over 0.35 s</small></span></button>
                  <button type="button" className="ae-act" data-a="fillers"><Ms i="content_cut" /><span><b>Remove filler words</b><small>4 um / uh</small></span></button>
                  <button type="button" className="ae-act"><Ms i="bolt" /><span><b>Improve hook</b><small>Three new hooks to choose from</small></span></button>
                </div>
                <div className="ae-tr-head" style={{ marginTop: 14 }}><b>Transcript</b><button type="button" className="linkbtn">Keep everything</button></div>
                <div className="ae-tr" data-a="transcript">
                  {TOKENS.map((x, i) =>
                    typeof x === "number" ? (
                      <React.Fragment key={i}><button type="button" className={"ae-p" + (pauseOn ? " cut" : "")}>{x.toFixed(1)} s</button> </React.Fragment>
                    ) : Array.isArray(x) ? (
                      <React.Fragment key={i}><button type="button" className={"ae-w fill" + (cutOn ? " cut" : "")}>{x[0]}</button> </React.Fragment>
                    ) : (
                      <React.Fragment key={i}><button type="button" data-a={i === 0 ? "word0" : undefined} className={"ae-w" + (i === 0 && cutWord > 0.5 ? " cut" : "") + (i === 12 ? " now" : "")}>{x}</button> </React.Fragment>
                    ),
                  )}
                </div>
              </div>
            )}
            {tool === "captions" && (
              <div>
                <div className="ed-p-head"><Ms i="closed_caption" /><h2>Captions</h2></div>
                <p className="ed-p-about">How the words on screen look and read. Double-click a line on the timeline to change its words right there. Nothing changes until you save.</p>
                <label className="cp-on"><input type="checkbox" readOnly checked /><span><b>Show captions</b><small>Off: no captions, the hook stays</small></span></label>
                <h3 className="cp-h">Presets</h3>
                <div className="cp-pres" data-a="presets">
                  {PRESETS.map(([id, name, col, hiCol, up]) => (
                    <button key={id} type="button" className="cp-pre" aria-pressed={id === look} data-a={"pre-" + id}>
                      <span className="cp-pre-s" style={{ color: col, textShadow: "0 0 2px #000", fontFamily: id === "pop" ? "Unbounded" : id === "cinema" ? "'JetBrains Mono'" : undefined }}>
                        {up ? "THE " : "the "}<i style={{ color: hiOf(hiCol) }}>{up ? "BEST" : "best"}</i>{up ? " VIEW" : " view"}
                      </span>
                      <b>{name}</b>
                    </button>
                  ))}
                </div>
                <h3 className="cp-h">Look</h3>
                <div className="cp-row"><span className="cp-lab">Font</span>
                  <select value="f" onChange={() => undefined}><option value="f">{look === "pop" ? "Bangers" : look === "clean" ? "Plus Jakarta Sans" : "Montserrat ExtraBold"}</option></select></div>
                <div className="cp-row" data-a="cap-size"><span className="cp-lab">Size</span>
                  <span className="cp-range"><input type="range" min={40} max={160} value={Math.round((look === "pop" ? 104 : look === "clean" ? 70 : 92) * capScale)} readOnly />
                    <output>{Math.round((look === "pop" ? 104 : look === "clean" ? 70 : 92) * capScale)}</output></span></div>
                <div className="cp-row"><span className="cp-lab">Colours</span>
                  <div className="cp-cols">
                    {[["#FFFFFF", "Text"], [hiOf(look === "pop" ? "#3DDC84" : "#FFD60A"), "Highlight"], ["#000000", "Outline"]].map(([c, l]) => (
                      <label key={l} className="cp-col"><input type="color" value={c.toLowerCase()} readOnly /><span>{l}</span></label>
                    ))}
                  </div></div>
              </div>
            )}
            {tool === "reframe" && (
              <div>
                <div className="ed-p-head"><Ms i="crop" /><h2>Reframe</h2></div>
                <p className="ed-p-about">What of the video's wide picture the vertical Short shows. It needs the video's file, while it's kept.</p>
                <div className="rf-seg" role="group" data-a="layouts">
                  {([["fill", "Fill", "crop_portrait", "Crop to what matters"], ["fit", "Fit", "fit_screen", "All of the picture"], ["split", "Split", "view_agenda", "Two views stacked"]] as const).map(([v, l, i, s]) => (
                    <button key={v} type="button" aria-pressed={layout === v} data-a={"rf-" + v}><Ms i={i} /><b>{l}</b><small>{s}</small></button>
                  ))}
                </div>
                <div className="rf-smart" role="group" style={{ marginTop: 12 }}>
                  <button type="button" className={"ghost" + (rfOn === "auto" ? " on" : "")} data-a="rf-auto" style={rfOn === "auto" ? { borderColor: "var(--primary)", background: "var(--primary-soft)" } : undefined}><Ms i="auto_awesome" />Auto layout per shot</button>
                  <button type="button" className={"ghost" + (rfOn === "follow" ? " on" : "")} data-a="rf-follow" style={rfOn === "follow" ? { borderColor: "var(--primary)", background: "var(--primary-soft)" } : undefined}><Ms i="face" />Follow the speaker</button>
                  <button type="button" className="ghost"><Ms i="touch_app" />Track something</button>
                </div>
              </div>
            )}
            {changes > 0 && (
              <div className="ed-savebar" data-a="savebar" style={{ marginTop: "auto" }}>
                <span className="ed-save-n">{changes} change{changes > 1 ? "s" : ""} not saved</span>
                <button type="button" className="linkbtn" id="edCancel">Discard</button>
                <button type="button" className="primary" data-a="save"><Ms i="save" />Save</button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
};
