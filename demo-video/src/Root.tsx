import React from "react";
import { Composition, staticFile, Still } from "remotion";
import { PitCrewDemo, DemoProps } from "./Video";
import { AUDIO, VIDEO, totalSeconds } from "./script";
import { Story, STORY_DAYS, storySeconds } from "./stories/Story";
import { IMAGE_DAYS, Poster } from "./images/Poster";

// The first of these files that's in public/, or "" (the optional voiceover and music).
const firstThere = async (names: string[]) => {
  for (const name of names) {
    try {
      const r = await fetch(staticFile(name), { method: "HEAD" });
      if (r.ok) return name;
    } catch {
      // not there
    }
  }
  return "";
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="PitCrewDemo"
    component={PitCrewDemo}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={Math.round(totalSeconds() * VIDEO.fps)}
    defaultProps={{ voiceover: "", music: "" } as DemoProps}
    calculateMetadata={async ({ props }) => ({
      durationInFrames: Math.round(totalSeconds() * VIDEO.fps),
      props: { ...props, voiceover: await firstThere(AUDIO.voiceover), music: await firstThere(AUDIO.music) },
    })}
  />
  <Stories />
  {IMAGE_DAYS.map((d) => (
    <Still key={d.day} id={`Image${d.day}`} component={Poster} width={VIDEO.width} height={VIDEO.height} defaultProps={{ day: d.day }} />
  ))}
  </>
);

// The Instagram Stories (src/stories/): one composition a day, Story1 ... Story7.
const Stories: React.FC = () => (
  <>
    {STORY_DAYS.map((d) => (
      <Composition
        key={d.day}
        id={`Story${d.day}`}
        component={Story}
        width={VIDEO.width}
        height={VIDEO.height}
        fps={VIDEO.fps}
        durationInFrames={Math.round(storySeconds(d) * VIDEO.fps)}
        defaultProps={{ day: d.day }}
      />
    ))}
  </>
);
