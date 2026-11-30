// 02 Clips: the review page fills with Shorts, one opens (its hook, hashtags, title and Instagram caption), a hashtag
// is added and the Instagram tab shows the caption.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/Device";
import { HookBox, PostText, ReviewPage, ShortCard } from "../screens/Review";
import { Shell } from "../screens/Shell";
import { SHORTS } from "../sampleData";
import { pop, sp, typed, useSceneTime } from "../time";

const DESIGN = 11;
const OPEN = 3.8;
const TYPE_A = 7.3, TYPE_B = 8.1, ADDED = 8.25;
const IG = 9.35;
const NEW_TAG = "travelvlog";

// what the playing Short says, a few words at a time (word-by-word captions, the said word in yellow)
const SAID: [string, string][] = [
  ["so the whole trip", "trip"],
  ["flights included", "flights"],
  ["cost us $2,000", "$2,000"],
  ["for two days", "two"],
  ["worth it? let's see", "worth"],
];

export const ClipsScene: React.FC = () => {
  const { t, fps } = useSceneTime(DESIGN);
  const s = SHORTS[1];
  const openP = sp(t, OPEN, fps, 0.6);
  const said = SAID[Math.floor(Math.max(0, t - OPEN) / 0.75) % SAID.length];
  const tags = t >= ADDED ? [...s.hashtags, NEW_TAG] : s.hashtags;
  const typing = t >= ADDED ? "" : typed(NEW_TAG, t, TYPE_A, TYPE_B);
  return (
    <AbsoluteFill>
      <Device
        kind="laptop"
        t={t}
        fps={fps}
        shots={[
          { t: 0, z: 1 },
          { t: 1.5, at: "reel", z: 1.35, ay: 0.45 },
          { t: 2.7, at: "tile2", z: 1.9 },
          { t: OPEN, at: "card", z: 1.4 },
          { t: 5.0, at: "hook", z: 2.5 },
          { t: 6.6, at: "tags", z: 2.5 },
          { t: 8.7, at: "tabs", z: 2.2, ay: 1.6 },
        ]}
        cursor={[
          { t: 2.6, at: "tile2", ay: 0.35 },
          { t: 3.0, at: "tile2", ay: 0.4, click: true, dur: 0.4 },
          { t: 6.6, at: "tagin", ax: 0.3, click: true },
          { t: 8.7, at: "igtab", click: true },
        ]}
      >
        <Shell active="drafts">
          <ReviewPage tileP={(i) => pop(t, 0.3 + i * 0.13, fps)} picked={new Set()}>
            {t >= OPEN && (
              <>
                <div className="tile-shade" style={{ opacity: openP }} />
                <ShortCard
                  s={s}
                  t={t}
                  caption={said[0]}
                  captionHi={said[1]}
                  style={{
                    opacity: openP,
                    transform: `translate(-50%,-50%) scale(${0.94 + 0.06 * openP})`,
                    maxHeight: 868,
                    overflow: "hidden",
                  }}
                  hook={<HookBox now={s.hook} anchor="hook" />}
                  post={<PostText s={s} tags={tags} typing={typing} tab={t >= IG ? "instagram" : "youtube"} newTag={{ tag: NEW_TAG, p: pop(t, ADDED, fps) }} />}
                />
              </>
            )}
          </ReviewPage>
        </Shell>
      </Device>
    </AbsoluteFill>
  );
};
