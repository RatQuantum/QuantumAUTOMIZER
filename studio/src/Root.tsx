import React from "react";
import { Composition } from "remotion";
import { Day106Short, DAY106_FRAMES } from "./videos/day106/Day106";
import { Day107Short, DAY107_FRAMES } from "./videos/day107/Day107";
import { Day108Short, DAY108_FRAMES } from "./videos/day108/Day108";
import { Day109Short, DAY109_FRAMES } from "./videos/day109/Day109";
import { Day110Short, DAY110_FRAMES } from "./videos/day110/Day110";
import { Day111Short, DAY111_FRAMES } from "./videos/day111/Day111";
import { Day112Short, DAY112_FRAMES } from "./videos/day112/Day112";
import { Day113Short, DAY113_FRAMES } from "./videos/day113/Day113";
import { Day114Short, DAY114_FRAMES } from "./videos/day114/Day114";
import { Day115Short, DAY115_FRAMES } from "./videos/day115/Day115";
import { Day116Short, DAY116_FRAMES } from "./videos/day116/Day116";

// One <Composition> per temple day (cartoon-3d-short skill). 1080x1920 at 30 fps.
export const Root: React.FC = () => (
  <>
    <Composition id="Day116" component={Day116Short} durationInFrames={DAY116_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day115" component={Day115Short} durationInFrames={DAY115_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day114" component={Day114Short} durationInFrames={DAY114_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day113" component={Day113Short} durationInFrames={DAY113_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day112" component={Day112Short} durationInFrames={DAY112_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day111" component={Day111Short} durationInFrames={DAY111_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day110" component={Day110Short} durationInFrames={DAY110_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day109" component={Day109Short} durationInFrames={DAY109_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day108" component={Day108Short} durationInFrames={DAY108_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day107" component={Day107Short} durationInFrames={DAY107_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Day106" component={Day106Short} durationInFrames={DAY106_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
