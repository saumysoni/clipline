// Fixed sample data for the screens: one made-up creator and one made-up video. No real users, no API calls.

export const CREATOR = {
  name: "Maya",
  channel: "Maya on the Move",
  handle: "@mayaonthemove",
  instagram: "@maya.onthemove",
};

export const VLOG = {
  title: "48 Hours in Iceland in Winter",
  file: "iceland-48-hours.mp4",
  size: "4.2 GB",
  length: "38:12",
  quality: "4K",
};

// Palettes for the drawn thumbnails (no photos are used).
export type Scenery = { sky: [string, string, string]; ground: string; glow: string };
export const SCENERY: Record<string, Scenery> = {
  aurora: { sky: ["#07131f", "#0d3b3a", "#1fbf8f"], ground: "#0a0f16", glow: "#5cffc4" },
  lagoon: { sky: ["#0b1a2b", "#1c4f73", "#8fd3e8"], ground: "#0d2233", glow: "#bff0ff" },
  ferry: { sky: ["#1a1020", "#5a2a3a", "#f28c5a"], ground: "#120c14", glow: "#ffc29a" },
  waterfall: { sky: ["#0e1620", "#2e4a5e", "#c9dbe6"], ground: "#0b1118", glow: "#ffffff" },
  hotdog: { sky: ["#1b0f0a", "#6b2a12", "#f2a33a"], ground: "#150b07", glow: "#ffd38a" },
  glacier: { sky: ["#0a1426", "#24508a", "#a9c8f0"], ground: "#0c1422", glow: "#dfeaff" },
};

export type Short = {
  idx: number;
  title: string;
  hook: string;
  hooks: { curiosity: string; bold: string; story: string };
  style: "curiosity" | "bold" | "story";
  line1: string;
  line2: string;
  scenery: keyof typeof SCENERY;
  start: string;
  end: string;
  seconds: number;
  why: string;
  hashtags: string[];
  caption: string;
  first7: { youtube: number; instagram: number };
  pair: { likes: [number, number]; shares: [number, number] };
};

export const SHORTS: Short[] = [
  {
    idx: 1,
    title: "The northern lights finally showed up",
    hook: "We waited 3 nights for this",
    hooks: { curiosity: "Was it worth the cold?", bold: "We waited 3 nights for this", story: "Night three, 1 a.m., and then…" },
    style: "bold",
    line1: "3 NIGHTS",
    line2: "FOR THIS",
    scenery: "aurora",
    start: "31:05",
    end: "31:52",
    seconds: 47,
    why: "The payoff of the whole trip, with a big reaction.",
    hashtags: ["iceland", "northernlights", "travel"],
    caption: "Three nights of clouds. Then this.",
    first7: { youtube: 18400, instagram: 9200 },
    pair: { likes: [1320, 980], shares: [210, 340] },
  },
  {
    idx: 2,
    title: "What 48 hours in Iceland really cost",
    hook: "$2,000 for 48 hours. Worth it?",
    hooks: { curiosity: "Where did the money go?", bold: "$2,000 for 48 hours. Worth it?", story: "I added up every receipt…" },
    style: "bold",
    line1: "$2,000",
    line2: "48 HOURS",
    scenery: "lagoon",
    start: "12:20",
    end: "13:04",
    seconds: 44,
    why: "A clear number people search for, said on camera.",
    hashtags: ["iceland", "travelbudget", "traveltips"],
    caption: "Flights, car, food, the lagoon: here's where every dollar went.",
    first7: { youtube: 26800, instagram: 14100 },
    pair: { likes: [2100, 1650], shares: [480, 720] },
  },
  {
    idx: 3,
    title: "We almost missed the last ferry",
    hook: "The ferry was already leaving",
    hooks: { curiosity: "Did we make it?", bold: "The ferry was already leaving", story: "Ten minutes, one road, no signal…" },
    style: "story",
    line1: "LAST",
    line2: "FERRY",
    scenery: "ferry",
    start: "07:41",
    end: "08:22",
    seconds: 41,
    why: "Tension and a clean ending.",
    hashtags: ["iceland", "roadtrip", "travelvlog"],
    caption: "Ten minutes, one road, zero signal.",
    first7: { youtube: 12100, instagram: 11800 },
    pair: { likes: [860, 1240], shares: [130, 260] },
  },
  {
    idx: 4,
    title: "Standing behind a waterfall",
    hook: "You can walk behind it",
    hooks: { curiosity: "What's behind the water?", bold: "You can walk behind it", story: "Soaked in 30 seconds…" },
    style: "curiosity",
    line1: "BEHIND",
    line2: "THE FALLS",
    scenery: "waterfall",
    start: "19:10",
    end: "19:48",
    seconds: 38,
    why: "A place most people don't know you can go.",
    hashtags: ["iceland", "waterfall", "seljalandsfoss"],
    caption: "Bring a rain jacket. Trust me.",
    first7: { youtube: 21500, instagram: 16900 },
    pair: { likes: [1720, 1910], shares: [300, 610] },
  },
  {
    idx: 5,
    title: "The hot dog everyone told us to try",
    hook: "Everyone said get the hot dog",
    hooks: { curiosity: "Is it really that good?", bold: "Everyone said get the hot dog", story: "First bite, honest reaction…" },
    style: "bold",
    line1: "THE",
    line2: "HOT DOG",
    scenery: "hotdog",
    start: "03:02",
    end: "03:39",
    seconds: 37,
    why: "Funny, honest first reaction.",
    hashtags: ["iceland", "foodie", "reykjavik"],
    caption: "Was it worth the hype? Honest first bite.",
    first7: { youtube: 15800, instagram: 19400 },
    pair: { likes: [1180, 2240], shares: [170, 520] },
  },
  {
    idx: 6,
    title: "Walking on a glacier for the first time",
    hook: "This ice is a thousand years old",
    hooks: { curiosity: "What does a glacier sound like?", bold: "This ice is a thousand years old", story: "Crampons on, first step…" },
    style: "bold",
    line1: "ON THE",
    line2: "GLACIER",
    scenery: "glacier",
    start: "24:33",
    end: "25:15",
    seconds: 42,
    why: "Big visuals and a fact from the guide.",
    hashtags: ["iceland", "glacier", "adventure"],
    caption: "Crampons on. First step onto thousand-year-old ice.",
    first7: { youtube: 23900, instagram: 12600 },
    pair: { likes: [1940, 1390], shares: [350, 400] },
  },
];

// The hook check (scene 03): what was said, and the hook that gets dropped.
export const HOOK_CHECK = {
  said: ["…so the whole trip, flights included, cost us", "2,000", "dollars. For two days."],
  saidAt: "12:41",
  badHook: "I spent $5,000 in one weekend",
  badNumber: "$5,000",
  goodHook: "$2,000 for 48 hours. Worth it?",
  goodNumber: "$2,000",
};

// The long video's upload page (scene 04).
export const PUBLISH = {
  titles: [
    "48 Hours in Iceland in Winter",
    "Iceland in 48 Hours: Northern Lights, Glaciers & a $2,000 Budget",
    "I Had 2 Days in Iceland. Here's Everything We Did",
  ],
  chosen: 1,
  description: [
    "Two days, one rental car and three nights chasing the northern lights.",
    "",
    "0:00 Landing in Reykjavík",
    "3:02 The famous hot dog",
    "7:41 Racing the last ferry",
    "12:20 What it all cost",
    "19:10 Behind the waterfall",
    "24:33 On the glacier",
    "31:05 The northern lights",
  ],
  tags: "iceland, iceland travel, northern lights, iceland in winter, travel vlog, iceland budget",
};

export const ANALYTICS_DATES = ["Nov 3", "Nov 5", "Nov 7", "Nov 9", "Nov 11", "Nov 13"];
