import { Composition } from "remotion";
import { Actua } from "./actua/Actua";
import { DURATION_S, FPS, HEIGHT, WIDTH } from "./actua/timeline";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Actua"
    component={Actua}
    durationInFrames={Math.round(DURATION_S * FPS)}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
