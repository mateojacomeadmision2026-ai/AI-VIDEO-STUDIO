import React from 'react';
import {Composition, Still} from 'remotion';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import {Video} from './Video';
import {FPS, TL} from './engine';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Millonario" component={Video} durationInFrames={Math.round(TL.duration * FPS)} fps={FPS} width={1920} height={1080} />
		<Still id="Frame" component={Video} width={1920} height={1080} />
	</>
);
