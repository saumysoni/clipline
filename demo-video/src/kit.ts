// The brand kit's look (tests/Pit-Crew-Brand-Kit.pdf) for the Stories: Story.tsx puts a theme here, and the pieces it
// shares with the demo (background, label, logo, captions, end card, hook check...) draw in the kit's four colours
// when one is set. No theme (the 60 s demo) = the demo's look, unchanged.
import { createContext, useContext } from "react";
import { Theme, THEMES } from "./images/themes";

export const RED = "#E5002B";
export const Kit = createContext<Theme | null>(null);
export const useKit = () => useContext(Kit);
export { THEMES };
// the page colour at some opacity (shades behind the label and the captions)
export const shade = (th: Theme, a: number) => (th.device === "light" ? `rgba(237,232,223,${a})` : `rgba(17,16,17,${a})`);
// the demo's accent, or the kit's red in a Story
export const useAccent = (demo: string) => (useKit() ? RED : demo);
