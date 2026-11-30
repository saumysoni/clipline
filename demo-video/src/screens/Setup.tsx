// Screen 1, "Make Shorts & Reels" (static/sections/setup.html, js/setup-form.js) and screen 2, "Making your Shorts"
// (static/sections/making.html, js/progress.js, stage names from web/store.py STAGES).
import React from "react";
import { VLOG } from "../sampleData";
import { Ms } from "./Shell";

export const SetupPage: React.FC<{ hasFile: boolean; over: boolean; sendPct: number | null; count: number }> = ({ hasFile, over, sendPct, count }) => (
  <section id="s1">
    <div className="page-head">
      <div>
        <div className="eyebrow">Make Shorts &amp; Reels</div>
        <h1>One video in. A week of Shorts out.</h1>
        <p className="lede">Add your video and tell Pit Crew what you want. It finds the best moments, cuts them vertical with captions, a hook and a thumbnail, and posts them on your schedule once you approve them.</p>
      </div>
      <button className="ghost" type="button"><Ms i="arrow_back" />Back to Drafts</button>
    </div>
    <div className="setup">
      <div>
        <div className="card">
          <div className="sec-head"><span className="badge">1</span><h2>Your video</h2><span className="tag good"><Ms i="hd" />Up to 4K</span></div>
          <label className={"drop" + (hasFile ? " has" : "")} data-a="drop" style={over && !hasFile ? { borderColor: "var(--primary)", background: "var(--primary-soft)" } : undefined}>
            <span className="drop-ic"><Ms i={hasFile ? "check" : "cloud_upload"} /></span>
            <span>{hasFile ? VLOG.file : "Drop your video here"}</span>
            <span>{hasFile ? `${VLOG.size} · ${VLOG.length} · ${VLOG.quality}` : "or click to choose the video file"}</span>
          </label>
          <p className="hint vlog-limits">Up to 3 hours per video.</p>
          <div className="or">OR</div>
          <label className="lab">Video link</label>
          <div className="with-ic"><Ms i="link" /><input type="text" readOnly placeholder="Drive, Dropbox or OneDrive link" /></div>
        </div>
        <div className="card">
          <div className="sec-head"><span className="badge">5</span><h2>How many Shorts?</h2><span className="tag">{count} Shorts</span></div>
          <div className="count-pick" id="countPick" role="radiogroup" data-a="count">
            {Array.from({ length: 10 }, (_, i) => (
              <button key={i} type="button" role="radio" aria-checked={i + 1 === count}>{i + 1}</button>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="sec-head"><span className="badge">6</span><h2>Caption style</h2></div>
          <div className="styles" role="radiogroup">
            <label><input type="radio" name="style" readOnly checked /><span className="chip"><span className="sample">THIS <b>HILL</b></span><small>Bold yellow</small></span></label>
            <label><input type="radio" name="style" readOnly /><span className="chip"><span className="sample clean">this <b>hill</b></span><small>Clean</small></span></label>
            <label><input type="radio" name="style" readOnly /><span className="chip"><span className="sample box">this <b>hill</b></span><small>Boxed</small></span></label>
          </div>
        </div>
      </div>
      <aside className="card summary" aria-label="Your plan" data-a="summary">
        <h3><Ms i="tune" />Your plan</h3>
        <dl className="plan">
          <div><dt>Video</dt><dd className={hasFile ? "" : "todo"}>{hasFile ? VLOG.file : "Not added yet"}</dd></div>
          <div><dt>Kind</dt><dd>Vlog or talk</dd></div>
          <div><dt>Shorts</dt><dd>{count}</dd></div>
          <div><dt>Must-have moments</dt><dd>None</dd></div>
          <div><dt>Captions</dt><dd>Bold yellow</dd></div>
        </dl>
        <button className="primary big" type="button" data-a="make">Make my {count} Shorts</button>
        {sendPct != null && <div className="bar" data-a="bar"><i style={{ width: `${sendPct}%` }} /></div>}
        <p className="fine"><Ms i="schedule" />Nothing is posted until you review and approve each Short.</p>
      </aside>
    </div>
  </section>
);

const STAGES = ["Getting your video", "Transcribing", "Finding the best moments", "Editing Shorts", "Designing thumbnails"];

export const MakingPage: React.FC<{ stage: number; msg: string; pct: number; spin: number }> = ({ stage, msg, pct, spin }) => (
  <section id="s2">
    <div className="work">
      <div className="page-head">
        <div>
          <div className="eyebrow">Making</div>
          <h1>Making your Shorts</h1>
          <p className="lede">A 45-minute video usually takes 10 to 30 minutes. You can close this tab: Pit Crew emails you when your Shorts are ready.</p>
        </div>
        <button className="ghost" type="button"><Ms i="arrow_back" />Back to Drafts</button>
      </div>
      <div className="card" data-a="tasks">
        <ul className="tasks">
          {STAGES.map((s, i) => {
            const cls = i < stage ? "done" : i === stage ? "active" : "";
            return (
              <li key={s} className={cls}>
                <span className="tick" style={i === stage ? { transform: `rotate(${spin}deg)` } : undefined}>
                  {i < stage ? <Ms i="check" /> : i === stage ? "" : i + 1}
                </span>
                {s}
                {i === stage && msg && <span className="sub">{msg} · {Math.round(pct)}%</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mk-acts">
        <button type="button" className="ghost"><Ms i="pause" /><span>Pause</span></button>
        <button type="button" className="ghost"><Ms i="stop_circle" />Stop</button>
      </p>
    </div>
  </section>
);
