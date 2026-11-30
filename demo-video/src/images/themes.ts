// The two looks for the daily Story images, exactly as the brand kit (tests/Pit-Crew-Brand-Kit.pdf) sets them: four
// colours only (red #E5002B, black #111011, beige #EDE8DF, white), the red glow in the background (top-right strong,
// bottom-left soft), dark and light alternating by day. scripts/check-contrast.mjs checks the text (≥ 4.5:1).
export type Theme = {
  name: string;
  bg: string; // the page's colour (contrast is checked against it)
  background: string; // with the brand kit's red glow
  ink: string; // headline, CTA line
  sub: string; // lead, footer (62 % of the text colour)
  hiBg: string; // the highlight block
  hiInk: string;
  button: string;
  buttonInk: string;
  card: string; // card fill
  cardBorder: string; // 1 px card border
  device: "light" | "dark"; // the app's own look inside a frame or card
  pattern: "none";
};

export const THEMES: Record<string, Theme> = {
  light: {
    name: "Light", bg: "#EDE8DF",
    background: "radial-gradient(ellipse 110% 60% at 85% -5%, rgba(229,0,43,0.16) 0%, rgba(237,232,223,0) 65%), radial-gradient(ellipse 80% 50% at -10% 110%, rgba(229,0,43,0.10) 0%, rgba(237,232,223,0) 60%), #EDE8DF",
    ink: "#111011", sub: "#65625F", hiBg: "#E5002B", hiInk: "#FFFFFF", button: "#111011", buttonInk: "#FFFFFF",
    card: "#FFFFFF", cardBorder: "rgba(17,16,17,.14)", device: "light", pattern: "none",
  },
  dark: {
    name: "Dark", bg: "#111011",
    background: "radial-gradient(ellipse 110% 60% at 85% -5%, #C3102E 0%, #6E0618 35%, rgba(17,16,17,0) 70%), radial-gradient(ellipse 80% 50% at -10% 110%, rgba(160,8,32,0.45) 0%, rgba(17,16,17,0) 60%), #111011",
    ink: "#FFFFFF", sub: "#A5A4A5", hiBg: "#E5002B", hiInk: "#FFFFFF", button: "#E5002B", buttonInk: "#FFFFFF",
    card: "#1F1E1F", cardBorder: "rgba(255,255,255,.14)", device: "dark", pattern: "none",
  },
};
