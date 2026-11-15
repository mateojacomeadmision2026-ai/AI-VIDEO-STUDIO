import React from "react";
import { Composition } from "remotion";
import { ensureFonts } from "./fonts";
import { TIMELINE } from "./timeline";
import { Video } from "./Video";
import { BrainTest } from "./scenes/BrainTest";

ensureFonts();

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Neuroplasticidad"
      component={Video}
      durationInFrames={TIMELINE.durationInFrames}
      fps={TIMELINE.fps}
      width={1920}
      height={1080}
    />
    <Composition id="BrainTest" component={BrainTest} durationInFrames={300} fps={30} width={1920} height={1080} />
  </>
);
