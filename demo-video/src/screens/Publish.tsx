// Screen 10, "Upload a video to YouTube" (static/sections/vlog-upload.html, js/vlog-upload.js): title ideas, a
// description with chapters, tags, the 16:9 thumbnail and Publish.
import React from "react";
import { CREATOR, PUBLISH, VLOG } from "../sampleData";
import { Thumb } from "../components/Thumb";
import { Ms } from "./Shell";

export const PublishPage: React.FC<{
  title: string;
  chosen: number | null;
  look: "frame" | "duotone";
  upPct: number | null;
  done: boolean;
  chapterGlow: number; // 0..1, lights the chapter lines
}> = ({ title, chosen, look, upPct, done, chapterGlow }) => (
  <section id="s10">
    <div className="work wide">
      <div className="page-head">
        <div>
          <div className="eyebrow">New video</div>
          <h1>Upload a video to YouTube</h1>
          <p className="lede">Pit Crew writes title ideas, a description with chapters, tags and a thumbnail. You check them, then upload.</p>
        </div>
        <button className="ghost" type="button"><Ms i="arrow_back" />Videos</button>
      </div>
      <div className="vu-grid">
        <div className="card vu-details">
          <div className="sec-head"><span className="badge">1</span><b>Details</b><span className="tag">Saved</span></div>
          <label className="lab">Title <small className="opt">{title.length} / 100</small></label>
          <input type="text" readOnly value={title} data-a="title" />
          <div className="vu-ideas" data-a="ideas">
            <span className="vu-ideas-l">Ideas</span>
            {PUBLISH.titles.map((t, i) => (
              <button key={t} type="button" className="vu-idea" aria-pressed={chosen === i} data-a={"idea" + i}>{t}</button>
            ))}
          </div>
          <label className="lab vu-gap">Description <small className="opt">the times become chapters on YouTube</small></label>
          <div style={{ position: "relative" }} data-a="desc">
            <textarea rows={11} readOnly value={PUBLISH.description.join("\n")} style={{ resize: "none" }} />
            {chapterGlow > 0 && (
              <div
                style={{
                  position: "absolute", left: 6, right: 6, top: 62, height: 7 * 22.6 + 6, borderRadius: 10,
                  border: "2px solid var(--cap)", boxShadow: "0 0 0 6px var(--cap-soft)", opacity: chapterGlow, pointerEvents: "none",
                }}
                data-a="chapters"
              />
            )}
          </div>
          <small className="hint">{PUBLISH.description.join("\n").length} / 5,000 · 7 chapters</small>
          <label className="lab vu-gap">Tags <small className="opt">separated by commas</small></label>
          <input type="text" readOnly value={PUBLISH.tags} data-a="tagsin" />
          <small className="hint">{PUBLISH.tags.length} / 500</small>
        </div>
        <div className="vu-side">
          <div className="card" data-a="thumbcard">
            <div className="sec-head"><span className="badge">2</span><b>Thumbnail</b></div>
            <div className="vu-thumb" style={{ position: "relative", aspectRatio: "16 / 9", overflow: "hidden" }} data-a="thumb">
              <Thumb scenery="aurora" wide line1="48 HOURS" line2="ICELAND" accentIdx={0} duotone={look === "duotone"} />
            </div>
            <div className="vu-thumb-acts">
              <div className="an-seg" role="group" data-a="look">
                <button type="button" aria-pressed={look === "frame"}>Frame</button>
                <button type="button" aria-pressed={look === "duotone"} data-a="duo">Duotone</button>
              </div>
              <a className="ghost sm"><Ms i="download" />Download</a>
            </div>
          </div>
          <div className="card" data-a="pubcard">
            <div className="sec-head"><span className="badge">3</span><b>Publish</b></div>
            <div className="acct"><Ms i="smart_display" className="yt" style={{ color: "#e5484d" }} /><span>Goes to <b>{CREATOR.channel}</b></span></div>
            <label className="when-lab">Visibility</label>
            <select value="public" onChange={() => undefined}><option value="public">Public, right away</option></select>
            <button className="primary big vu-gap" type="button" data-a="upload"><Ms i={done ? "check_circle" : "cloud_upload"} />{done ? "Uploaded" : "Upload to YouTube"}</button>
            {upPct != null && <div className="bar"><i style={{ width: `${upPct}%` }} /></div>}
            <p className="hint">{done ? `Live on YouTube: ${VLOG.title}` : upPct != null ? `Uploading · ${Math.round(upPct)}%` : ""}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);
