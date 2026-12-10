import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Vitals } from '@/engine/types';

export default function VitalsTrend({ history }: { history: { t: number; vitals: Vitals }[] }) {
  const data = history.map((h) => ({ t: h.t, FC: h.vitals.hr, PAS: h.vitals.sbp, SpO2: h.vitals.spo2, FR: h.vitals.rr }));
  return (
    <figure className="mt-3">
      <figcaption className="mb-1 text-sm text-muted">Tendencia (minutos simulados)</figcaption>
      <div className="h-48">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
            <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
            <XAxis dataKey="t" stroke="var(--muted)" fontSize={11} />
            <YAxis stroke="var(--muted)" fontSize={11} />
            <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink)' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line dataKey="FC" stroke="#3ecf8e" dot={false} isAnimationActive={false} />
            <Line dataKey="PAS" stroke="#ff6b6b" dot={false} isAnimationActive={false} />
            <Line dataKey="SpO2" stroke="#4cc3ff" dot={false} isAnimationActive={false} />
            <Line dataKey="FR" stroke="#f5a524" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
