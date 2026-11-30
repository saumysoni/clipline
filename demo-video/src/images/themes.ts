// The 7 looks for the daily Story images, one per day so the feed never repeats the same dark look. Each says what its
// text and accents are; scripts/check-contrast.mjs checks ink / sub / button text against their backgrounds (≥ 4.5:1).
export type Theme = {
  name: string;
  bg: string; // the page's colour (contrast is checked against it)
  background: string; // CSS background (gradients, patterns go in `pattern`)
  ink: string; // headline
  sub: string; // the line under it, small text
  hiBg: string; // the highlighted word's marker
  hiInk: string;
  button: string; // the Follow bar
  buttonInk: string;
  device: "light" | "dark"; // the app's own look inside the frame
  pattern: "grain" | "none" | "dots" | "grid" | "checker" | "rays";
};

export const THEMES: Record<string, Theme> = {
  cream: {
    name: "Cream paper", bg: "#F6F1E7", background: "#F6F1E7", ink: "#14110F", sub: "#5B524A",
    hiBg: "#E8002D", hiInk: "#FFFFFF", button: "#14110F", buttonInk: "#FFFFFF", device: "light", pattern: "grain",
  },
  yellow: {
    name: "Pit-lane yellow", bg: "#FFD60A", background: "#FFD60A", ink: "#141100", sub: "#3D3400",
    hiBg: "#141100", hiInk: "#FFD60A", button: "#141100", buttonInk: "#FFD60A", device: "light", pattern: "rays",
  },
  red: {
    name: "Race red", bg: "#D90029", background: "linear-gradient(160deg,#FF2D55 0%,#E8002D 45%,#B80024 100%)", ink: "#FFFFFF",
    sub: "#FFFFFF", hiBg: "#FFFFFF", hiInk: "#C00026", button: "#FFFFFF", buttonInk: "#C00026", device: "dark", pattern: "dots",
  },
  mint: {
    name: "Mint", bg: "#DDF7EC", background: "#DDF7EC", ink: "#0B3D35", sub: "#2F5D55",
    hiBg: "#0B4F45", hiInk: "#DDF7EC", button: "#0B4F45", buttonInk: "#FFFFFF", device: "light", pattern: "dots",
  },
  blueprint: {
    name: "Blueprint", bg: "#0E2A5C", background: "#0E2A5C", ink: "#FFFFFF", sub: "#C9D8F5",
    hiBg: "#FFD60A", hiInk: "#0E2A5C", button: "#FFFFFF", buttonInk: "#0E2A5C", device: "light", pattern: "grid",
  },
  sunset: {
    name: "Sunset", bg: "#E0457A", background: "linear-gradient(165deg,#FF9F45 0%,#FF6B5E 45%,#E0457A 100%)", ink: "#1A0810",
    sub: "#1A0810", hiBg: "#1A0810", hiInk: "#FFFFFF", button: "#1A0810", buttonInk: "#FFFFFF", device: "light", pattern: "none",
  },
  checker: {
    name: "Chequered flag", bg: "#FAFAF7", background: "#FAFAF7", ink: "#111111", sub: "#4A4A4A",
    hiBg: "#E8002D", hiInk: "#FFFFFF", button: "#E8002D", buttonInk: "#FFFFFF", device: "light", pattern: "checker",
  },
};
