import { useMemo, useState } from 'react';
import { describeLesion, FINDING_OPTIONS, keyLabel, localize, predict, SEGMENTS, SITES, siteById, type Lesion, type Side, type SiteId } from '../lib/lesion';

export function LesionLab() {
  const [mode, setMode] = useState<'directo' | 'inverso'>('directo');
  const [site, setSite] = useState<SiteId>('medula-hemiseccion');
  const [side, setSide] = useState<Side>('izq');
  const [segment, setSegment] = useState('T10');
  const [segmentTo, setSegmentTo] = useState('C8');
  const [obs, setObs] = useState<Set<string>>(new Set());
  const meta = siteById.get(site)!;
  const lesion: Lesion = { site, side, segment: meta.needsSegment ? segment : undefined, segmentTo: meta.needsRange ? segmentTo : undefined };
  const findings = useMemo(() => predict(lesion), [site, side, segment, segmentTo]); // eslint-disable-line react-hooks/exhaustive-deps
  const cands = useMemo(() => localize(obs), [obs]);
  const groups = [...new Set(FINDING_OPTIONS.map((o) => o.group))];
  const siteGroups = [...new Set(SITES.map((s) => s.group))];

  return (
    <div className="stack">
      <div className="notice" role="note">
        <span aria-hidden="true">⚠︎</span>
        <span><strong>Herramienta educativa.</strong> Aplica reglas de manual sobre decusaciones y territorios; no considera variantes anatómicas, lesiones múltiples ni la evolución temporal. No sirve para diagnosticar.</span>
      </div>
      <div className="seg" role="group" aria-label="Modo">
        <button aria-pressed={mode === 'directo'} onClick={() => setMode('directo')}>Lesión → déficits</button>
        <button aria-pressed={mode === 'inverso'} onClick={() => setMode('inverso')}>Hallazgos → localización</button>
      </div>
      {mode === 'directo' ? (
        <div className="split">
          <div className="card stack">
            <label className="field">Localización
              <select value={site} onChange={(e) => setSite(e.target.value as SiteId)} data-testid="lesion-site">
                {siteGroups.map((g) => (
                  <optgroup key={g} label={g}>
                    {SITES.filter((s) => s.group === g).map((s) => <option key={s.id} value={s.id}>{s.label}{s.eponym ? ` — ${s.eponym}` : ''}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            {!meta.bilateral ? (
              <div className="row">
                <span className="tiny">Lado de la lesión:</span>
                <div className="seg" role="group" aria-label="Lado de la lesión">
                  <button aria-pressed={side === 'der'} onClick={() => setSide('der')}>Derecho</button>
                  <button aria-pressed={side === 'izq'} onClick={() => setSide('izq')}>Izquierdo</button>
                </div>
              </div>
            ) : null}
            {meta.needsSegment ? (
              <div className="row">
                <label className="field" style={{ flex: 1 }}>{meta.needsRange ? 'Desde el segmento' : 'Segmento medular'}
                  <select value={segment} onChange={(e) => setSegment(e.target.value)} data-testid="lesion-segment">
                    {SEGMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                {meta.needsRange ? (
                  <label className="field" style={{ flex: 1 }}>Hasta
                    <select value={segmentTo} onChange={(e) => setSegmentTo(e.target.value)}>
                      {SEGMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                ) : null}
              </div>
            ) : null}
            <p className="tiny">Recuerda: un segmento medular no está a la altura de la vértebra del mismo nombre (consulta la tabla de los 31 pares).</p>
          </div>
          <div className="card" aria-live="polite">
            <h3>{describeLesion(lesion)}</h3>
            <ul className="list" data-testid="lesion-findings">
              {findings.map((f, i) => (
                <li key={i} className="li" style={{ display: 'block', padding: '10px 2px' }}>
                  <div className="li-title">{f.text}</div>
                  <div className="tiny">{f.because}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="split">
          <div className="card">
            <h3>Marca los hallazgos</h3>
            {groups.map((g) => (
              <fieldset key={g} style={{ border: 0, padding: 0, margin: '0 0 10px' }}>
                <legend className="tiny" style={{ fontWeight: 700 }}>{g}</legend>
                {FINDING_OPTIONS.filter((o) => o.group === g).map((o) => (
                  <label key={o.key} className="check">
                    <input
                      type="checkbox"
                      checked={obs.has(o.key)}
                      data-finding={o.key}
                      onChange={(e) => {
                        const n = new Set(obs);
                        if (e.target.checked) n.add(o.key);
                        else n.delete(o.key);
                        setObs(n);
                      }}
                    />
                    {o.label}
                  </label>
                ))}
              </fieldset>
            ))}
            <button className="btn small" onClick={() => setObs(new Set())}>Limpiar</button>
          </div>
          <div className="card sticky" aria-live="polite">
            <h3>Localizaciones compatibles</h3>
            {!obs.size ? <p className="muted">Marca uno o más hallazgos.</p> : null}
            {obs.size && !cands.length ? <p className="muted">Ninguna localización simple del modelo explica estos hallazgos.</p> : null}
            <ol data-testid="lesion-candidates" style={{ paddingLeft: 18 }}>
              {cands.map((c, i) => (
                <li key={i} style={{ marginBottom: 10 }}>
                  <strong>{describeLesion(c.lesion)}</strong> <span className="chip accent">{Math.round(c.score * 100)} %</span>
                  {c.missing.length ? <div className="tiny">No explica: {c.missing.map(keyLabel).join('; ')}</div> : null}
                  {c.extra.length ? <div className="tiny">Predice además: {c.extra.slice(0, 4).map(keyLabel).join('; ')}{c.extra.length > 4 ? '…' : ''}</div> : null}
                </li>
              ))}
            </ol>
            <p className="tiny">Puntuación = coincidencias / (hallazgos marcados ∪ hallazgos predichos).</p>
          </div>
        </div>
      )}
    </div>
  );
}
