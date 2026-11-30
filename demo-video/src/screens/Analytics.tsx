// Screen 6, Analytics › Videos (static/sections/analytics.html): "Each clip's first week" (js/analytics-clips.js
// clipChart: one line per platform through the clips, views in each clip's first 7 days) and "YouTube vs Instagram,
// clip by clip" (js/analytics-videos.js anPairsPaint, the an-cols bars).
import React from "react";
import { ANALYTICS_DATES, SHORTS } from "../sampleData";
import { Ms } from "./Shell";

const compact = (n: number) => (n >= 1000 ? (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, "") + "K" : String(Math.round(n)));
const full = (n: number) => Math.round(n).toLocaleString("en-US");

const PLATS: ["youtube" | "instagram", string, string][] = [
  ["youtube", "YouTube", "var(--c-yt)"],
  ["instagram", "Instagram", "var(--c-ig)"],
];

// p: how far the lines have drawn (0..1); hover: a clip index to show its tooltip
export const FirstWeekChart: React.FC<{ p: number; hover: number | null; hoverP: number }> = ({ p, hover, hoverP }) => {
  const W = 1060, H = 260, L = 46, R = 20, T = 12, Bm = 26, n = SHORTS.length;
  const max = 30000;
  const X = (i: number) => L + (i * (W - L - R)) / (n - 1);
  const Y = (v: number) => T + (H - T - Bm) * (1 - v / max);
  const reach = p * (n - 1); // how many segments are drawn
  return (
    <div className="an-viz" style={{ position: "relative" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img">
        <g className="grid">{[0, 1, 2, 3, 4].map((k) => <line key={k} x1={L} x2={W - R} y1={Y((max * k) / 4)} y2={Y((max * k) / 4)} />)}</g>
        <g className="axis">
          {[0, 1, 2, 3, 4].map((k) => <text key={k} x={L - 8} y={Y((max * k) / 4) + 4} textAnchor="end">{compact((max * k) / 4)}</text>)}
          {SHORTS.map((_, i) => <text key={i} x={X(i)} y={H - 6} textAnchor="middle">{i + 1}</text>)}
        </g>
        {hover != null && <line x1={X(hover)} x2={X(hover)} y1={T} y2={H - Bm} stroke="var(--line-2)" strokeWidth={1.5} opacity={hoverP} />}
        {PLATS.map(([k, , color]) => {
          const pts = SHORTS.map((s, i) => [X(i), Y(s.first7[k])] as const);
          return (
            <g key={k}>
              <polyline
                points={pts.map((q) => q.join(",")).join(" ")}
                fill="none" stroke={color} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round"
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p}
              />
              {pts.map(([x, y], i) => {
                const on = Math.max(0, Math.min(1, (reach - i + 0.5) * 2));
                return <circle key={i} cx={x} cy={y} r={5 * on} fill={i === n - 1 ? "var(--panel)" : color} stroke={color} strokeWidth={2} />;
              })}
            </g>
          );
        })}
      </svg>
      <div className="an-legend">
        {PLATS.map(([, nm, color]) => <span key={nm}><i style={{ background: color }} />{nm}</span>)}
        <span><i className="hollow" />Still in its first week</span>
      </div>
      {hover != null && hoverP > 0 && (
        <div
          className="tip"
          data-a="tip"
          style={{
            position: "absolute", left: `${(X(hover) / W) * 100 + 1.5}%`, top: 6, opacity: hoverP,
            background: "var(--raised)", border: "1px solid var(--line-2)", borderRadius: 12, padding: "10px 12px",
            boxShadow: "var(--shadow)", fontSize: ".84rem", minWidth: 220, transform: `translateY(${(1 - hoverP) * 8}px)`,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 2 }}>{SHORTS[hover].title}</div>
          <div style={{ color: "var(--muted)", fontSize: ".78rem", marginBottom: 6 }}>Clip {hover + 1} · {ANALYTICS_DATES[hover]}</div>
          {PLATS.map(([k, nm, color]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <i style={{ width: 10, height: 10, borderRadius: 3, background: color, display: "inline-block" }} />
              <b className="mono">{full(SHORTS[hover].first7[k])}</b><span style={{ color: "var(--muted)" }}>{nm}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const PairChart: React.FC<{ title: string; key2: "likes" | "shares"; note: string; p: number; anchor: string }> = ({ title, key2, note, p, anchor }) => {
  const vals = SHORTS.map((s) => s.pair[key2]);
  const max = Math.max(...vals.flat());
  const tot = (i: 0 | 1) => vals.reduce((a, v) => a + v[i], 0);
  return (
    <div className="an-pair-chart" data-a={anchor}>
      <div className="an-head"><h3>{title}</h3><span className="sub">YouTube {full(tot(0))} · Instagram {full(tot(1))}</span></div>
      <div className="an-cols" role="img">
        {vals.map((v, i) => (
          <div className="grp" key={i}>
            {(["yt", "ig"] as const).map((c, j) => {
              const pp = Math.max(0, Math.min(1, p * 1.6 - i * 0.12));
              return (
                <div key={c} className={"col " + c}>
                  <b style={{ opacity: pp }}>{full(v[j] * pp)}</b>
                  <i style={{ height: `${Math.max(1.5, (v[j] / max) * 82) * pp}%` }} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="an-cols-lab">{SHORTS.map((s) => <span key={s.idx}>{s.title}</span>)}</div>
      <p className="sub">{note}</p>
    </div>
  );
};

export const AnalyticsPage: React.FC<{ lineP: number; hover: number | null; hoverP: number; barsP: number; scroll: number }> = ({ lineP, hover, hoverP, barsP, scroll }) => (
  <section id="s6" style={{ transform: `translateY(${-scroll}px)` }}>
    <div className="work wide an-root">
      <div className="page-head">
        <div>
          <div className="eyebrow">Analytics</div>
          <h1>How your videos are doing</h1>
          <p className="lede">YouTube and Instagram, side by side.</p>
        </div>
        <button className="ghost" type="button"><Ms i="refresh" />Refresh</button>
      </div>
      <div className="ptabs an-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="false"><Ms i="dashboard" />Overview</button>
        <button type="button" role="tab" aria-selected="true"><Ms i="video_library" />Videos</button>
        <button type="button" role="tab" aria-selected="false"><Ms i="groups" />Audience</button>
        <button type="button" role="tab" aria-selected="false"><Ms i="trending_up" />Grow</button>
      </div>
      <div className="an-filters" role="group">
        <div className="an-seg an-plat-seg" role="group">
          <button type="button" aria-pressed="true">Both</button>
          <button type="button"><i className="dot yt" />YouTube</button>
          <button type="button"><i className="dot ig" />Instagram</button>
        </div>
        <div className="an-range-wrap">
          <div className="an-seg" role="group"><button type="button" aria-pressed="true">All time</button><button type="button" aria-pressed="false"><span>Custom</span><Ms i="expand_more" /></button></div>
        </div>
      </div>
      <div className="an-plat"><i style={{ background: "var(--primary)" }} /><h2>Each clip's first week</h2><span>Views in each clip's first 7 days, so old and new clips compare fairly</span></div>
      <div className="an-card" id="anCmp" data-a="chart" style={{ marginTop: 14 }}>
        <div className="an-head"><div><h2>First 7 days, clip by clip</h2><p className="sub">Views in each clip's first 7 days, oldest to newest. Hollow dots: still in their first week.</p></div><button type="button" className="an-tbtn" aria-pressed="false">Table</button></div>
        <div className="an-viz-wrap"><div className="an-viz-in"><FirstWeekChart p={lineP} hover={hover} hoverP={hoverP} /></div></div>
      </div>
      <div className="an-card an-pair-card" style={{ marginTop: 16 }} data-a="pairs">
        <div className="an-head">
          <div><h2>YouTube vs Instagram, clip by clip</h2><p className="sub">Totals since each clip was posted. “Per 1,000 views” compares them fairly.</p></div>
          <div className="an-seg" role="group"><button type="button" aria-pressed="true">Totals</button><button type="button" aria-pressed="false">Per 1,000 views</button></div>
        </div>
        <div className="an-legend-plats"><span><i className="yt" />YouTube</span><span><i className="ig" />Instagram</span></div>
        <div className="an-pair-grid">
          <PairChart title="Likes" key2="likes" p={barsP} anchor="likes" note="A like is a quicker tap on Instagram, so compare each app with itself over time, not with the other." />
          <PairChart title="Shares" key2="shares" p={barsP} anchor="shares" note="Each share puts the clip in front of someone new, so shares travel further than likes." />
        </div>
      </div>
    </div>
  </section>
);
