import type { SoundId } from '@/engine/types';

/**
 * Sonidos de auscultación SINTETIZADOS con Web Audio (sin grabaciones de terceros).
 * Son representaciones didácticas simplificadas: sirven para reconocer patrones de ritmo y
 * timbre, no reproducen con fidelidad la auscultación real.
 */
export const SOUND_INFO: Record<SoundId, { label: string; description: string }> = {
  'corazon-normal': { label: 'Ruidos cardíacos normales', description: 'Dos ruidos por ciclo (R1 «lub», R2 «dub») a ritmo regular.' },
  'corazon-taquicardia': { label: 'Taquicardia regular', description: 'Ciclos regulares y rápidos; la diástole se acorta.' },
  'corazon-s3': { label: 'Tercer ruido (R3)', description: 'Ruido grave protodiastólico tras R2 («galope»), típico de sobrecarga de volumen.' },
  'corazon-roce': { label: 'Roce pericárdico', description: 'Sonido áspero, como de cuero rozado, en sístole y diástole.' },
  'corazon-irregular': { label: 'Ritmo irregularmente irregular', description: 'Intervalos variables sin patrón, como en la fibrilación auricular.' },
  'pulmon-normal': { label: 'Murmullo vesicular normal', description: 'Soplo suave, más audible en inspiración.' },
  'pulmon-crepitantes': { label: 'Crepitantes', description: 'Chasquidos breves y discontinuos al final de la inspiración.' },
  'pulmon-sibilancias': { label: 'Sibilancias', description: 'Sonidos continuos musicales, sobre todo espiratorios.' },
  'pulmon-disminuido': { label: 'Murmullo disminuido', description: 'Sonido respiratorio muy atenuado.' },
};

type Ctx = AudioContext;

function thump(ctx: Ctx, out: AudioNode, t: number, freq: number, dur: number, gain: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq * 1.4, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noiseBuffer(ctx: Ctx, seconds: number): AudioBuffer {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function noise(ctx: Ctx, out: AudioNode, t: number, dur: number, gain: number, freq: number, q = 0.7, attack = 0.4) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, dur + 0.1);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + dur * attack);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
  src.stop(t + dur + 0.05);
}

function heart(ctx: Ctx, out: AudioNode, start: number, seconds: number, bpm: number, opts: { s3?: boolean; rub?: boolean; irregular?: boolean }) {
  let t = start;
  while (t < start + seconds) {
    const rr = opts.irregular ? (60 / bpm) * (0.6 + Math.random() * 0.8) : 60 / bpm;
    const systole = Math.min(0.32, rr * 0.38);
    thump(ctx, out, t, 55, 0.11, 0.9);
    thump(ctx, out, t + systole, 75, 0.08, 0.6);
    if (opts.s3) thump(ctx, out, t + systole + 0.14, 38, 0.09, 0.45);
    if (opts.rub) {
      noise(ctx, out, t + 0.04, systole * 0.7, 0.25, 900, 2.5, 0.5);
      noise(ctx, out, t + systole + 0.08, rr * 0.25, 0.18, 900, 2.5, 0.5);
    }
    t += rr;
  }
}

function lungs(ctx: Ctx, out: AudioNode, start: number, seconds: number, kind: 'normal' | 'crepitantes' | 'sibilancias' | 'disminuido') {
  const cycle = 4;
  for (let t = start; t < start + seconds; t += cycle) {
    const level = kind === 'disminuido' ? 0.05 : 0.22;
    noise(ctx, out, t, 1.6, level, 450, 0.6, 0.7);
    noise(ctx, out, t + 1.6, 2.2, level * 0.45, 350, 0.6, 0.2);
    if (kind === 'crepitantes') {
      for (let i = 0; i < 9; i++) {
        const ct = t + 0.8 + Math.random() * 0.8;
        noise(ctx, out, ct, 0.012, 0.6, 1600 + Math.random() * 800, 1.5, 0.3);
      }
    }
    if (kind === 'sibilancias') {
      for (const f of [420, 560]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        lfo.frequency.value = 5;
        lg.gain.value = 8;
        lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t + 1.7);
        g.gain.linearRampToValueAtTime(0.08, t + 2.0);
        g.gain.linearRampToValueAtTime(0.0001, t + 3.7);
        o.connect(g).connect(out);
        o.start(t + 1.7);
        lfo.start(t + 1.7);
        o.stop(t + 3.8);
        lfo.stop(t + 3.8);
      }
    }
  }
}

let current: { ctx: AudioContext; timer: ReturnType<typeof setTimeout> } | null = null;

export function stopSound(): void {
  if (!current) return;
  clearTimeout(current.timer);
  current.ctx.close().catch(() => undefined);
  current = null;
}

/** Reproduce el sonido durante `seconds`. Devuelve false si el navegador no admite Web Audio. */
export function playSound(id: SoundId, seconds = 8, onEnd?: () => void): boolean {
  stopSound();
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return false;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);
  const t0 = ctx.currentTime + 0.05;
  switch (id) {
    case 'corazon-normal': heart(ctx, master, t0, seconds, 72, {}); break;
    case 'corazon-taquicardia': heart(ctx, master, t0, seconds, 118, {}); break;
    case 'corazon-s3': heart(ctx, master, t0, seconds, 96, { s3: true }); break;
    case 'corazon-roce': heart(ctx, master, t0, seconds, 92, { rub: true }); break;
    case 'corazon-irregular': heart(ctx, master, t0, seconds, 110, { irregular: true }); break;
    case 'pulmon-normal': lungs(ctx, master, t0, seconds, 'normal'); break;
    case 'pulmon-crepitantes': lungs(ctx, master, t0, seconds, 'crepitantes'); break;
    case 'pulmon-sibilancias': lungs(ctx, master, t0, seconds, 'sibilancias'); break;
    case 'pulmon-disminuido': lungs(ctx, master, t0, seconds, 'disminuido'); break;
  }
  const timer = setTimeout(() => {
    stopSound();
    onEnd?.();
  }, seconds * 1000 + 200);
  current = { ctx, timer };
  return true;
}
