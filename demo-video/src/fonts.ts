// The app's fonts and icon font, loaded from local files (renders work offline), and a wait until they're in so
// no frame is drawn with a fallback font or icon names instead of icons.
import "@fontsource/unbounded/latin-500.css";
import "@fontsource/unbounded/latin-600.css";
import "@fontsource/unbounded/latin-700.css";
import "@fontsource/unbounded/latin-800.css";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-800.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "material-symbols/outlined.css";
import { continueRender, delayRender } from "remotion";

const FACES = [
  "500 20px Unbounded", "700 20px Unbounded", "800 20px Unbounded",
  "400 20px 'Plus Jakarta Sans'", "500 20px 'Plus Jakarta Sans'", "600 20px 'Plus Jakarta Sans'", "700 20px 'Plus Jakarta Sans'", "800 20px 'Plus Jakarta Sans'",
  "500 20px 'JetBrains Mono'", "600 20px 'JetBrains Mono'", "700 20px 'JetBrains Mono'",
  "400 20px 'Material Symbols Outlined'",
];

const handle = delayRender("Loading fonts");
Promise.all(FACES.map((f) => document.fonts.load(f, f.includes("Material") ? "bolt" : "Ag$2")))
  .catch((e) => console.warn("A font didn't load", e))
  .then(() => continueRender(handle));
