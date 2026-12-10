import type { TestResult } from '@/engine/results';
import { VisualView } from './visuals/Schematics';

const FLAG = {
  normal: { label: '', cls: '' },
  alto: { label: '↑ alto', cls: 'text-warn font-semibold' },
  bajo: { label: '↓ bajo', cls: 'text-warn font-semibold' },
  anormal: { label: 'anormal', cls: 'text-warn font-semibold' },
  critico: { label: '‼ crítico', cls: 'text-risk font-bold' },
} as const;

function range(r: TestResult['rows'][number]['analyte']['ref']): string {
  if (r.low !== undefined && r.high !== undefined) return `${r.low}–${r.high}`;
  if (r.high !== undefined) return `< ${r.high}`;
  if (r.low !== undefined) return `> ${r.low}`;
  return '—';
}

export function ResultView({ result }: { result: TestResult }) {
  return (
    <div className="space-y-3">
      {result.rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <caption className="sr-only">Resultados de {result.test.label}</caption>
            <thead className="text-left text-xs uppercase text-muted">
              <tr>
                <th scope="col" className="py-1 pr-2">Parámetro</th>
                <th scope="col" className="py-1 pr-2">Resultado</th>
                <th scope="col" className="py-1 pr-2">Unidad</th>
                <th scope="col" className="py-1 pr-2">Referencia orientativa</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.analyte.id} className="border-t border-line">
                  <th scope="row" className="py-1.5 pr-2 font-normal">{row.analyte.label}</th>
                  <td className={`tabular py-1.5 pr-2 ${FLAG[row.flag].cls}`}>
                    {row.display} <span className="text-xs">{FLAG[row.flag].label}</span>
                  </td>
                  <td className="py-1.5 pr-2 text-muted">{row.analyte.unit}</td>
                  <td className="py-1.5 pr-2 text-muted">
                    {range(row.analyte.ref)}
                    {row.analyte.ref.note && <span className="block text-xs">{row.analyte.ref.note}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {result.report && <p className="rounded-lg bg-surface-2 p-3 text-sm">{result.report}</p>}
      {result.visual && <VisualView visual={result.visual} />}
      <p className="text-xs text-muted">Los intervalos de referencia son orientativos para adultos y varían según el laboratorio, el método, la edad, el sexo y situaciones como el embarazo.</p>
    </div>
  );
}
