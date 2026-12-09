import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Float, PresentationControls } from '@react-three/drei';
import { useMemo } from 'react';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { AbdomenModel } from '@/scenes/anatomy/AbdomenModel';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ProgressBar } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { useProgress } from '@/stores/progressStore';
import { useSettings, qualityProfile } from '@/stores/settingsStore';
import { CHALLENGES } from '@/educational-content/challenges';
import { ORGANS } from '@/educational-content/organs';
import { INSTRUMENTS } from '@/educational-content/instruments';
import { LESSONS } from '@/educational-content/library';

function HeroScene() {
  const reduced = useSettings((s) => s.prefs.reducedMotion);
  const detail = qualityProfile(useSettings((s) => s.prefs.quality)).segments * 0.8;
  return (
    <>
      <hemisphereLight args={['#dfe9ff', '#10141a', 0.55]} />
      <directionalLight position={[4, 5, 6]} intensity={1.7} />
      <directionalLight position={[-5, 1, -4]} intensity={0.9} color="#4fe0e6" />
      <PresentationControls global={false} cursor polar={[-0.3, 0.3]} azimuth={[-0.9, 0.9]} snap>
        <Float speed={reduced ? 0 : 1.2} rotationIntensity={reduced ? 0 : 0.25} floatIntensity={reduced ? 0 : 0.4}>
          <group rotation={[0.05, -0.5, 0]} scale={0.95}>
            <AbdomenModel interactive={false} forceCutaway detail={detail} />
          </group>
        </Float>
      </PresentationControls>
    </>
  );
}

function ShortcutCard({ to, icon, eyebrow, title, text, delay }: { to: string; icon: IconName; eyebrow: string; title: string; text: string; delay: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.45 }}>
      <Link to={to} className="glass group flex h-full flex-col rounded-3xl p-5 transition-colors hover:bg-white/[0.06]">
        <div className="flex items-center justify-between">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-clinical-500/15 text-clinical-300"><Icon name={icon} /></span>
          <Icon name="chevronRight" size={18} className="text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
        </div>
        <p className="eyebrow mt-4">{eyebrow}</p>
        <p className="mt-1 text-[16px] font-semibold text-white">{title}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-300">{text}</p>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const data = useProgress((s) => s.data);
  const recommended = useMemo(() => CHALLENGES.find((c) => !data.challengeResults.some((r) => r.challengeId === c.id)) ?? CHALLENGES[0]!, [data.challengeResults]);
  const suture = data.practiceSessions.filter((s) => s.kind === 'suture');
  const best = suture.reduce((a, s) => Math.max(a, s.metrics.score), 0);
  const overall = (data.exploredOrgans.length / ORGANS.length + data.exploredInstruments.length / INSTRUMENTS.length + data.lessonsCompleted.length / LESSONS.length + Math.min(1, data.challengeResults.length / CHALLENGES.length)) / 4;

  return (
    <div className="h-full overflow-y-auto">
      <section className="relative flex flex-col overflow-hidden lg:block lg:h-[min(100%,820px)] lg:min-h-[620px]">
        <div className="absolute inset-0 scene-bg" />
        <div className="relative h-[46vh] min-h-[300px] lg:absolute lg:inset-0 lg:left-[38%] lg:h-auto">
          <SceneCanvas label="Modelo anatómico esquemático del abdomen en rotación" camera={{ position: [0, 0.3, 9.2], fov: 36 }}>
            <HeroScene />
          </SceneCanvas>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-ink-900 to-transparent lg:block" />
        <div className="relative z-10 flex flex-col px-6 pb-10 pt-2 md:px-10 lg:h-full lg:max-w-[46%] lg:justify-center lg:pb-16 lg:pt-20">
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            Surgical Education & Simulation Platform
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mt-3 text-[46px] font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-[76px]">
            SURGEON <span className="bg-gradient-to-br from-clinical-300 to-clinical-500 bg-clip-text text-transparent">X</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="mt-4 text-[19px] font-light text-ink-200 md:text-[22px]">
            Explora la anatomía. Comprende la cirugía.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate('/atlas')}>Comenzar exploración</Button>
            <Button size="lg" icon="suture" onClick={() => navigate('/suturas')}>Laboratorio de suturas</Button>
          </motion.div>
          <div className="pointer-events-auto mt-8 max-w-md"><Disclaimer compact /></div>
        </div>
      </section>

      <section className="relative z-10 mx-auto grid max-w-6xl gap-4 px-5 pb-16 md:grid-cols-2 md:px-10 xl:grid-cols-4">
        <ShortcutCard to="/atlas" icon="atlas" eyebrow="Atlas 3D" title="Anatomía abdominal" text="Capas de la pared, vísceras y grandes vasos. Aísla, oculta y consulta fichas." delay={0.05} />
        <ShortcutCard to="/suturas" icon="suture" eyebrow="Módulo estrella" title="Laboratorio de suturas" text="Practica la secuencia de un punto simple sobre material sintético virtual." delay={0.1} />
        <ShortcutCard to="/desafios" icon="challenge" eyebrow="Desafío recomendado" title={recommended.title} text={recommended.objective} delay={0.15} />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Link to="/progreso" className="glass flex h-full flex-col rounded-3xl p-5 hover:bg-white/[0.06]">
            <p className="eyebrow">Tu progreso</p>
            <p className="tabular mt-3 text-4xl font-semibold text-white">{Math.round(overall * 100)}<span className="text-lg text-ink-400">%</span></p>
            <div className="mt-3"><ProgressBar value={overall} /></div>
            <ul className="mt-4 space-y-1.5 text-[12.5px] text-ink-300">
              <li className="flex justify-between"><span>Estructuras exploradas</span><span className="tabular text-white">{data.exploredOrgans.length}/{ORGANS.length}</span></li>
              <li className="flex justify-between"><span>Prácticas de sutura</span><span className="tabular text-white">{suture.length}</span></li>
              <li className="flex justify-between"><span>Mejor puntuación</span><span className="tabular text-white">{best || '—'}</span></li>
              <li className="flex justify-between"><span>Logros</span><span className="tabular text-white">{data.achievements.length}</span></li>
            </ul>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
