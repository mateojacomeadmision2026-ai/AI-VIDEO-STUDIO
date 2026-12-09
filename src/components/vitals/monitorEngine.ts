import {
  createSimulator, ecgShape, meanArterialPressure, plethShape, respShape, stepSimulator,
  type VitalSimulator, type VitalTargets,
} from '@/simulations/physiology/vitals';

export const TRACE_SECONDS = 6;
export const SAMPLE_RATE = 60; // muestras por segundo en el buffer de dibujo

export class MonitorEngine {
  sim: VitalSimulator;
  targets: VitalTargets;
  readonly n = TRACE_SECONDS * SAMPLE_RATE;
  ecg = new Float32Array(this.n);
  pleth = new Float32Array(this.n);
  resp = new Float32Array(this.n);
  cursor = 0;
  private acc = 0;

  constructor(targets: VitalTargets) {
    this.targets = targets;
    this.sim = createSimulator(targets);
  }

  setTargets(t: VitalTargets) {
    this.targets = t;
  }

  advance(dt: number) {
    this.acc += Math.min(dt, 0.25);
    const step = 1 / SAMPLE_RATE;
    while (this.acc >= step) {
      this.acc -= step;
      this.sim = stepSimulator(this.sim, this.targets, step);
      const c = this.sim.cardiacPhase;
      // La onda de pulso periférica aparece con retraso respecto al QRS.
      this.ecg[this.cursor] = ecgShape(c);
      this.pleth[this.cursor] = plethShape(c - 0.12) * (0.6 + 0.4 * Math.min(1, (this.sim.current.spo2 - 80) / 18));
      this.resp[this.cursor] = respShape(this.sim.respPhase);
      this.cursor = (this.cursor + 1) % this.n;
    }
  }
}

function trace(ctx: CanvasRenderingContext2D, buf: Float32Array, cursor: number, x: number, y: number, w: number, h: number, color: string, scale: number, offset: number) {
  const n = buf.length;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, h / 40);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < n; i++) {
    // Barrido: se borra una pequeña franja delante del cursor, como en un monitor real.
    const gap = (i - cursor + n) % n;
    if (gap < n * 0.03) { started = false; continue; }
    const px = x + (i / (n - 1)) * w;
    const py = y + h - ((buf[i] as number) * scale + offset) * h;
    if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

export function drawMonitor(ctx: CanvasRenderingContext2D, w: number, h: number, m: MonitorEngine, label = 'PACIENTE FICTICIO · DATOS SIMULADOS') {
  const v = m.sim.current;
  ctx.fillStyle = '#05070a';
  ctx.fillRect(0, 0, w, h);
  const pad = w * 0.02;
  const wavesW = w * 0.68;
  const rowH = (h - pad * 4) / 3;
  ctx.font = `${Math.round(h * 0.035)}px ui-monospace, Menlo, monospace`;
  ctx.fillStyle = '#5d6a80';
  ctx.fillText(label, pad, pad + h * 0.03);
  const top = pad * 2 + h * 0.02;
  const rows: [Float32Array, string, number, number, string][] = [
    [m.ecg, '#4ade9a', 0.75, 0.15, 'ECG II'],
    [m.pleth, '#4fe0e6', 0.7, 0.12, 'PLETH'],
    [m.resp, '#ffbf4d', 0.6, 0.2, 'RESP'],
  ];
  rows.forEach(([buf, color, scale, offset, name], i) => {
    const y = top + i * (rowH * 0.95);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.7;
    ctx.font = `${Math.round(h * 0.03)}px ui-monospace, Menlo, monospace`;
    ctx.fillText(name, pad, y + h * 0.035);
    ctx.globalAlpha = 1;
    trace(ctx, buf, m.cursor, pad, y, wavesW, rowH * 0.85, color, scale, offset);
  });
  const x0 = pad * 2 + wavesW;
  const colW = w - x0 - pad;
  const big = Math.round(h * 0.13);
  const small = Math.round(h * 0.035);
  const block = (yy: number, name: string, value: string, unit: string, color: string) => {
    ctx.fillStyle = color;
    ctx.font = `${small}px ui-monospace, Menlo, monospace`;
    ctx.fillText(`${name}  ${unit}`, x0, yy);
    ctx.font = `600 ${big}px -apple-system, Helvetica, sans-serif`;
    ctx.fillText(value, x0, yy + big * 0.95);
  };
  const bh = (h - pad * 2) / 4;
  block(pad + small, 'FC', String(Math.round(v.heartRate)), 'lpm', '#4ade9a');
  block(pad + small + bh, 'SpO₂', String(Math.round(v.spo2)), '%', '#4fe0e6');
  block(pad + small + bh * 2, 'FR', String(Math.round(v.respRate)), 'rpm', '#ffbf4d');
  ctx.fillStyle = '#e3e8ef';
  ctx.font = `${small}px ui-monospace, Menlo, monospace`;
  ctx.fillText('PA  mmHg', x0, pad + small + bh * 3);
  ctx.font = `600 ${Math.round(big * 0.62)}px -apple-system, Helvetica, sans-serif`;
  ctx.fillText(`${Math.round(v.systolic)}/${Math.round(v.diastolic)}`, x0, pad + small + bh * 3 + big * 0.7);
  ctx.font = `${small}px ui-monospace, Menlo, monospace`;
  ctx.fillStyle = '#8b97ab';
  ctx.fillText(`(${Math.round(meanArterialPressure(v.systolic, v.diastolic))})`, x0 + colW * 0.6, pad + small + bh * 3 + big * 0.7);
}
