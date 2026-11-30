// Screen 3, Review (static/sections/review.html): the Shorts as tiles (js/review-tiles.js), an opened Short's card
// (js/review.js cardHTML) with its hook box (js/hooks.js hookHTML) and hashtags / title / caption (js/post-text.js).
import React from "react";
import { Short, SHORTS, VLOG } from "../sampleData";
import { Thumb } from "../components/Thumb";
import { Ms } from "./Shell";

const HOOK_NAMES: Record<string, string> = { curiosity: "Curiosity", bold: "Bold", story: "Story", custom: "Your own", none: "No text hook" };

export type HookOpt = { id: string; key: string; text: React.ReactNode; checked?: boolean; style?: React.CSSProperties; extra?: React.ReactNode; anchor?: string };

export const HookBox: React.FC<{ now: string; editing?: boolean; opts?: HookOpt[]; input?: string; anchor?: string }> = ({ now, editing, opts = [], input, anchor }) => (
  <div className="hookbox" data-a={anchor}>
    <div className="hk-head"><span className="small-lab"><Ms i="bolt" fill />Hook</span><button type="button" className="linkbtn hk-change">Change</button></div>
    <div className="hk-now">{now}</div>
    {editing && (
      <div className="hk-edit">
        <ul className="hk-opts" role="radiogroup">
          {opts.map((o) => (
            <li key={o.id} style={o.style} data-a={o.anchor}>
              <label style={{ position: "relative" }}>
                <input type="radio" readOnly checked={!!o.checked} />
                <span><small>{HOOK_NAMES[o.key] || o.key}</small>{o.text}</span>
                {o.extra}
              </label>
            </li>
          ))}
          <li><label><input type="radio" readOnly checked={false} /><span><small>No text hook</small>Let the original audio open the Short</span></label></li>
        </ul>
        <input type="text" className="hk-text" readOnly value={input ?? now} />
        <label className="hk-thumb"><input type="checkbox" readOnly checked /> Also put it on the thumbnail</label>
        <div className="redo-row"><button type="button" className="primary hk-apply" data-a="apply">Apply</button><button type="button" className="ghost hk-cancel">Cancel</button></div>
      </div>
    )}
  </div>
);

export const PostText: React.FC<{ s: Short; tags: string[]; typing: string; tab: "youtube" | "instagram"; newTag?: { tag: string; p: number } }> = ({ s, tags, typing, tab, newTag }) => (
  <div className="ptx">
    <div className="tfield pt-tags" data-a="tags">
      <label className="fld-lab">Hashtags<span className="pt-both"> · YouTube and Instagram</span></label>
      <div className="pt-chips">
        {tags.map((t) => (
          <span key={t} className="pt-chip" style={newTag && newTag.tag === t ? { transform: `scale(${newTag.p})`, background: "var(--primary-soft)" } : undefined}>
            #{t}<button type="button" className="pt-x"><Ms i="close" /></button>
          </span>
        ))}
        <input className="pt-tag-in" type="text" readOnly value={typing} placeholder="Add a hashtag" data-a="tagin" />
      </div>
    </div>
    <div className="pt-tabs" role="tablist" data-a="tabs">
      <button type="button" role="tab" aria-selected={tab === "youtube"}><Ms i="smart_display" className="yt" />YouTube</button>
      <button type="button" role="tab" aria-selected={tab === "instagram"} data-a="igtab"><Ms i="photo_camera" className="ig" />Instagram</button>
    </div>
    {tab === "youtube" ? (
      <div className="pt-panel" role="tabpanel">
        <div className="tfield"><label className="fld-lab">YouTube title</label><input className="title" type="text" readOnly value={s.title} /></div>
        <small className="pt-hint">The description is written for you: the hook, a link to the full video and the hashtags.</small>
      </div>
    ) : (
      <div className="pt-panel" role="tabpanel" data-a="igcap">
        <div className="tfield"><label className="fld-lab">Instagram caption</label>
          <textarea className="pt-cap" rows={3} readOnly value={s.caption} />
          <div className="pt-row"><small className="pt-state">Suggested</small><small className="pt-count">{s.caption.length} / 2,200</small></div>
          <small className="pt-hint">The hashtags are added at the end.</small>
        </div>
      </div>
    )}
  </div>
);

export const ShortCard: React.FC<{
  s: Short;
  t: number;
  open?: boolean;
  style?: React.CSSProperties;
  hook: React.ReactNode;
  post?: React.ReactNode;
  caption?: string;
  captionHi?: string;
  picked?: boolean;
}> = ({ s, t, open = true, style, hook, post, caption, captionHi, picked }) => (
  <article className={"short" + (open ? " open" : "") + (picked ? " on" : "")} style={style} data-a="card">
    <div className="phone" data-a="player">
      <Thumb scenery={s.scenery} caption={caption ?? "we waited three nights"} captionHi={captionHi ?? "three"} t={t} />
    </div>
    <button type="button" className="tile-x" aria-label="Close"><Ms i="close" /></button>
    <div className="toggle" role="group"><button type="button" aria-pressed="true"><Ms i="play_circle" />Short</button><button type="button" aria-pressed="false"><Ms i="image" />Thumbnail</button></div>
    <div className="meta"><span className="tc"><Ms i="schedule" />{s.start}–{s.end} · {s.seconds}s</span></div>
    {hook}
    {post}
    <div className="why">{s.why}</div>
    <div className="row">
      <label className="keep"><input type="checkbox" readOnly checked={!!picked} /> Post this</label>
      <span className="links"><button type="button" className="linkbtn retry"><Ms i="refresh" />Try again</button><a><Ms i="download" />Save</a></span>
    </div>
  </article>
);

export const ReviewPage: React.FC<{ tileP: (i: number) => number; picked: Set<number>; children?: React.ReactNode }> = ({ tileP, picked, children }) => (
  <section id="s3">
    <div id="reviewView">
      <div className="page-head">
        <div>
          <div className="eyebrow">Review</div>
          <h1>Your Shorts are ready</h1>
          <p className="lede">Play each one, edit the title and hook, flip to see the thumbnail, and tick <b>Post this</b> on the ones you want to post. Not happy with one? <b>Try again</b>. Missing a moment? <b>Add a Short</b>.</p>
        </div>
        <button className="ghost" type="button"><Ms i="arrow_back" />Back to Drafts</button>
        <button className="ghost" type="button"><Ms i="add" />New video</button>
      </div>
      <div id="reel" data-a="reel">
        {SHORTS.map((s, i) => {
          const p = tileP(i);
          return (
            <article
              key={s.idx}
              className={"short" + (picked.has(s.idx) ? " on" : "")}
              data-a={"tile" + s.idx}
              style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + 0.1 * p})` }}
            >
              <div className="phone"><Thumb scenery={s.scenery} line1={s.line1} line2={s.line2} accentIdx={i} /></div>
              <div className="tile-cap"><div className="tile-title">{s.title}</div><div className="tile-meta">{s.seconds}s</div></div>
              <div className="row"><label className="keep"><input type="checkbox" readOnly checked={picked.has(s.idx)} /> Post this</label></div>
            </article>
          );
        })}
      </div>
      {children}
    </div>
  </section>
);

export const reviewTitle = `From "${VLOG.title}"`;
