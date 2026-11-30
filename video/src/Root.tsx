import React from 'react';
import {Composition, Still} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/800.css';
import {Video, FPS} from './Video';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Mineros" component={Video} durationInFrames={Math.ceil(timeline.duration * FPS)} fps={FPS} width={1080} height={1920} />
		<Still id="Frame" component={Video} width={1080} height={1920} />
	</>
);
