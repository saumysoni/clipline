// The app's frame: sidebar (static/sections/sidebar.html) + main. Under 1024 px wide the app's own CSS turns the
// sidebar into the top bar, so the phone shows that automatically.
import React from "react";
import { CREATOR } from "../sampleData";

type Nav = "videos" | "clips" | "drafts" | "scheduled" | "analytics";

const NAV: [Nav, string, string][] = [
  ["videos", "video_library", "Videos"],
  ["clips", "movie", "Shorts & Reels"],
  ["drafts", "edit_note", "Drafts"],
  ["scheduled", "calendar_month", "Scheduled"],
  ["analytics", "insights", "Analytics"],
];

export const Ms: React.FC<{ i: string; fill?: boolean; style?: React.CSSProperties; className?: string }> = ({ i, fill, style, className }) => (
  <span className={"ms" + (fill ? " fill" : "") + (className ? " " + className : "")} aria-hidden="true" style={style}>{i}</span>
);

const LogoSvg: React.FC = () => (
  <svg className="logo" viewBox="0 0 32 32">
    <defs>
      <linearGradient id="pcRedShell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF3358" /><stop offset="1" stopColor="#B3001F" /></linearGradient>
    </defs>
    <rect x="1" y="1" width="30" height="30" rx="8" fill="url(#pcRedShell)" />
    <rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="none" stroke="#fff" strokeOpacity=".18" />
    <g transform="translate(16 16) skewX(-14) translate(-16 -16)" fill="#fff">
      <rect x="8.6" y="17" width="4.4" height="7.5" rx="1.1" opacity=".55" />
      <rect x="14.3" y="12.5" width="4.4" height="12" rx="1.1" opacity=".8" />
      <rect x="20" y="7.5" width="4.4" height="17" rx="1.1" />
    </g>
  </svg>
);

export const Sidebar: React.FC<{ active?: Nav | "create" }> = ({ active }) => (
  <aside className="side" aria-label="Pit Crew" style={{ height: "100%", position: "relative" }}>
    <a className="brand"><span className="brand-logo" aria-hidden="true"><LogoSvg /></span><span className="wm">Pit<b>Crew</b></span></a>
    <button type="button" className={"primary create" + (active === "create" ? " now" : "")}><Ms i="add" /><span className="cr-t">Create</span></button>
    <div className="jobs-now" />
    <nav className="side-group side-nav" aria-label="Pages">
      <div className="side-label">Workspace</div>
      {NAV.map(([k, icon, name]) => (
        <button key={k} type="button" className={"navlink" + (active === k ? " now" : "")}>
          <span className="st-ic"><Ms i={icon} /></span><span><b>{name}</b></span>
        </button>
      ))}
    </nav>
    <div className="side-foot">
      <div className="side-group side-accts">
        <div className="side-label">Channels</div>
        <button type="button" className="pill"><span className="dot on" /><Ms i="smart_display" className="pl-ic yt" /><span className="pl-t">{CREATOR.channel}</span><span className="pl-more" /><Ms i="expand_more" className="pl-caret" /></button>
        <button type="button" className="pill"><span className="dot on" /><Ms i="photo_camera" className="pl-ic ig" /><span className="pl-t">{CREATOR.instagram}</span><span className="pl-more" /><Ms i="expand_more" className="pl-caret" /></button>
      </div>
      <div className="side-group side-me">
        <button type="button" className="navlink sm"><span className="st-ic"><Ms i="settings" /></span><span className="me-t"><b>Settings</b><small /></span></button>
      </div>
    </div>
  </aside>
);

export const Shell: React.FC<{ active?: Nav | "create"; children: React.ReactNode; mainStyle?: React.CSSProperties }> = ({ active, children, mainStyle }) => (
  <div className="app" style={{ height: "100%", minHeight: 0 }}>
    <Sidebar active={active} />
    <main className="main" style={{ overflow: "hidden", minHeight: 0, ...mainStyle }}>
      <div className="page">{children}</div>
    </main>
  </div>
);
