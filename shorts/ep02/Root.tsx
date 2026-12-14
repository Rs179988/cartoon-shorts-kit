import React from "react";
import { Composition } from "remotion";
import { Ep02 } from "./Ep02";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Ep02" component={Ep02} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: true, audio: true }} />
    <Composition id="Ep02NoCaptions" component={Ep02} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: false, audio: false }} />
    <Composition id="Ep02Skeleton" component={Ep02} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: true, captions: false, audio: false }} />
  </>
);
