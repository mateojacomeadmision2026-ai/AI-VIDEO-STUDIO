import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { prog } from "./anim";
import {
  Background,
  Captions,
  ChapterIndicator,
  ProgressBar,
  SectionCard,
  TagLayer,
  Vignette,
} from "./components/Overlays";
import { Intro } from "./scenes/Intro";
import { S1Brain, S1LTP, S1Regions, S1Synapse } from "./scenes/Section1";
import { S2Dopamine, S2Multitask, S2Phone, S2Sleep, S2Stress } from "./scenes/Section2";
import { S3Focus, S3SleepExercise, S3Study } from "./scenes/Section3";
import { S4Change, S4Circuits } from "./scenes/Section4";
import { S5Compare } from "./scenes/Section5";
import { Credits, Final, S6Conclusion } from "./scenes/Section6";
import { SECTION_COLORS } from "./theme";
import { SceneData, SceneProvider, TIMELINE } from "./timeline";

const SCENES: Record<string, React.FC> = {
  intro: Intro,
  s1_brain: S1Brain,
  s1_synapse: S1Synapse,
  s1_ltp: S1LTP,
  s1_regions: S1Regions,
  s2_phone: S2Phone,
  s2_multitask: S2Multitask,
  s2_sleep: S2Sleep,
  s2_dopamine: S2Dopamine,
  s2_stress: S2Stress,
  s3_sleep_ex: S3SleepExercise,
  s3_study: S3Study,
  s3_focus: S3Focus,
  s4_change: S4Change,
  s4_circuits: S4Circuits,
  s5_compare: S5Compare,
  s6_conclusion: S6Conclusion,
  final: Final,
  credits: Credits,
};

const isHeader = (s: SceneData) =>
  s.section !== null && s.section >= 1 && s.lines.length > 0 && s.lines[0].from > 60;

const SceneShell: React.FC<{ scene: SceneData; children: React.ReactNode }> = ({ scene, children }) => {
  const f = useCurrentFrame();
  const d = scene.durationInFrames;
  const fade = Math.min(prog(f, 0, 9), 1 - prog(f, d - 9, 9));
  const header = isHeader(scene);
  const cardUntil = header ? scene.lines[0].from + 4 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: fade }}>{children}</AbsoluteFill>
      <Vignette />
      <AbsoluteFill style={{ opacity: fade }}>
        <TagLayer scene={scene} />
        <ChapterIndicator scene={scene} hideUntil={header ? cardUntil : 0} />
      </AbsoluteFill>
      {header ? <SectionCard scene={scene} until={cardUntil} /> : null}
    </AbsoluteFill>
  );
};

const GlobalBackground: React.FC = () => {
  const f = useCurrentFrame();
  const s = TIMELINE.scenes.find((x) => f >= x.from && f < x.from + x.durationInFrames) ?? TIMELINE.scenes[0];
  return <Background color={SECTION_COLORS[s.section ?? 0] ?? SECTION_COLORS[0]} />;
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#030714" }}>
    <GlobalBackground />
    {TIMELINE.scenes.map((s) => {
      const Comp = SCENES[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={s.id}>
          <SceneProvider scene={s}>
            <SceneShell scene={s}>
              <Comp />
            </SceneShell>
          </SceneProvider>
        </Sequence>
      );
    })}
    <Captions />
    <ProgressBar />
    <Html5Audio src={staticFile("audio/narration.mp3")} />
    <Html5Audio src={staticFile("audio/music.mp3")} volume={0.24} />
  </AbsoluteFill>
);
