import { Bar, BarChart, CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { breakdownAverages, bySpecialty, scoreTrend } from '@/progress/analytics';
import type { CaseResult } from '@/progress/types';

const tooltipStyle = { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--ink)' };

export default function Charts({ results }: { results: CaseResult[] }) {
  const trend = scoreTrend(results);
  const sp = bySpecialty(results);
  const areas = breakdownAverages(results);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <figure className="card p-3">
        <figcaption className="mb-2 text-sm font-semibold">Nota por caso (orden cronológico)</figcaption>
        <div className="h-56">
          <ResponsiveContainer>
            <LineChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
              <XAxis dataKey="n" stroke="var(--muted)" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="var(--muted)" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${String(v)}/100`, 'Nota']} labelFormatter={(n) => trend[Number(n) - 1]?.caso ?? ''} />
              <Line type="monotone" dataKey="total" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>
      <figure className="card p-3">
        <figcaption className="mb-2 text-sm font-semibold">Rendimiento medio por área (% del máximo)</figcaption>
        <div className="h-56">
          <ResponsiveContainer>
            <RadarChart data={areas} outerRadius="70%">
              <PolarGrid stroke="var(--line)" />
              <PolarAngleAxis dataKey="area" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar dataKey="porcentaje" stroke="var(--info)" fill="var(--info)" fillOpacity={0.3} isAnimationActive={false} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </figure>
      <figure className="card p-3 lg:col-span-2">
        <figcaption className="mb-2 text-sm font-semibold">Nota media por especialidad</figcaption>
        <div className="h-56">
          <ResponsiveContainer>
            <BarChart data={sp} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="var(--muted)" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="var(--muted)" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="media" fill="var(--accent)" isAnimationActive={false} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  );
}
