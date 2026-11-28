import type { ReactElement, KeyboardEvent } from 'react';
import { sarcomereGeometry, FROG, type SarcomereParams } from '../lib/physio';

export type Band = 'z' | 'm' | 'a' | 'i' | 'h' | 'fino' | 'grueso';
export const BAND_LABELS: Record<Band, string> = { z: 'Disco (línea) Z', m: 'Línea M', a: 'Banda A', i: 'Banda I', h: 'Zona H', fino: 'Filamento fino (actina)', grueso: 'Filamento grueso (miosina)' };

export function SarcomereSVG({ L, params = FROG, highlight, onPick, labels = true, attached = 0, blocked = false }: {
  L: number; params?: SarcomereParams; highlight?: Band | null; onPick?: (b: Band) => void; labels?: boolean;
  /** fracción 0–1 de cabezas unidas (solo visual) */ attached?: number; /** tropomiosina bloqueando */ blocked?: boolean;
}) {
  const W = 640, cx = W / 2, s = 140; // px por µm
  const g = sarcomereGeometry(L, params);
  const zL = cx - (L / 2) * s, zR = cx + (L / 2) * s;
  const thickL = cx - (params.thick / 2) * s, thickR = cx + (params.thick / 2) * s;
  const rowsThin = [40, 64, 88, 112, 136];
  const rowsThick = [52, 76, 100, 124];
  const hl = (b: Band) => highlight === b;
  const pick = (b: Band) => onPick ? { role: 'button', tabIndex: 0, 'aria-label': BAND_LABELS[b], onClick: () => onPick(b), onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(b); } }, className: 'hit' } : {};
  const heads: ReactElement[] = [];
  const bare = (params.bareZone / 2) * s;
  rowsThick.forEach((y, r) => {
    for (let x = thickL + 6; x < thickR - 4; x += 11) {
      if (Math.abs(x - cx) < bare) continue;
      const left = x < cx;
      const idx = Math.floor((x - thickL) / 11) + r * 7;
      const isAttached = !blocked && attached > 0 && ((idx * 37) % 100) / 100 < attached;
      // la cabeza solo puede unirse donde hay filamento fino encima/debajo
      const thinReach = left ? zL + params.thin * s : zR - params.thin * s;
      const overThin = left ? x <= thinReach : x >= thinReach;
      const dy = isAttached && overThin ? 10 : 6;
      heads.push(<line key={`${r}-${x}`} x1={x} y1={y} x2={x + (left ? -4 : 4)} y2={y - dy} stroke={isAttached && overThin ? 'var(--accent)' : 'var(--l-pro)'} strokeWidth={2} strokeLinecap="round" />);
    }
  });
  return (
    <svg viewBox={`0 0 ${W} 230`} role="img" aria-label={`Esquema de sarcómero, longitud ${L.toFixed(2)} µm`}>
      <title>{`Sarcómero esquemático — L = ${L.toFixed(2)} µm (no a escala molecular)`}</title>
      {/* bandas */}
      <g opacity={0.9}>
        <rect x={zL} y={20} width={Math.max(0, thickL - zL)} height={140} fill={hl('i') ? 'color-mix(in srgb, var(--blue) 30%, transparent)' : 'transparent'} {...pick('i')} />
        <rect x={thickR} y={20} width={Math.max(0, zR - thickR)} height={140} fill={hl('i') ? 'color-mix(in srgb, var(--blue) 30%, transparent)' : 'transparent'} {...(onPick ? { ...pick('i'), tabIndex: -1 } : {})} />
        <rect x={thickL} y={20} width={thickR - thickL} height={140} fill={hl('a') ? 'color-mix(in srgb, var(--l-int) 28%, transparent)' : 'color-mix(in srgb, var(--fg-3) 7%, transparent)'} {...pick('a')} />
        {g.hZone > 0 && <rect x={cx - (g.hZone / 2) * s} y={20} width={g.hZone * s} height={140} fill={hl('h') ? 'color-mix(in srgb, var(--green) 30%, transparent)' : 'transparent'} {...pick('h')} />}
      </g>
      {/* filamentos finos */}
      <g stroke={hl('fino') ? 'var(--accent)' : 'var(--l-sup)'} strokeWidth={hl('fino') ? 4 : 3} strokeLinecap="round" {...pick('fino')}>
        {rowsThin.map((y) => <g key={y}><line x1={zL} y1={y} x2={zL + params.thin * s} y2={y} /><line x1={zR} y1={y} x2={zR - params.thin * s} y2={y} /></g>)}
        {blocked && rowsThin.map((y) => <g key={'tm' + y} stroke="var(--yellow)" strokeWidth={1.5} strokeDasharray="4 3"><line x1={zL} y1={y + 3} x2={zL + params.thin * s} y2={y + 3} /><line x1={zR} y1={y + 3} x2={zR - params.thin * s} y2={y + 3} /></g>)}
      </g>
      {/* filamentos gruesos */}
      <g {...pick('grueso')}>
        {rowsThick.map((y) => <line key={y} x1={thickL} y1={y} x2={thickR} y2={y} stroke={hl('grueso') ? 'var(--accent)' : 'var(--l-pro)'} strokeWidth={hl('grueso') ? 7 : 6} strokeLinecap="round" />)}
        {heads}
      </g>
      {/* Z y M */}
      <g>
        {[zL, zR].map((x, i) => <polyline key={i} points={`${x},20 ${x - 6},45 ${x + 6},70 ${x - 6},95 ${x + 6},120 ${x - 6},145 ${x},160`} fill="none" stroke={hl('z') ? 'var(--accent)' : 'var(--fg)'} strokeWidth={hl('z') ? 4 : 3} />)}
      </g>
      <line x1={cx} y1={24} x2={cx} y2={156} stroke={hl('m') ? 'var(--accent)' : 'var(--fg-2)'} strokeWidth={hl('m') ? 4 : 2} strokeDasharray="3 3" />
      {onPick && (
        <g>
          {/* áreas de toque amplias (≥ 22 px) para líneas finas */}
          <rect x={zL - 12} y={18} width={24} height={144} fill="transparent" {...pick('z')} />
          <rect x={zR - 12} y={18} width={24} height={144} fill="transparent" {...pick('z')} tabIndex={-1} />
          <rect x={cx - 11} y={18} width={22} height={144} fill="transparent" {...pick('m')} />
        </g>
      )}
      {labels && (
        <g fontSize={13} fill="var(--fg-2)" textAnchor="middle">
          <text x={zL} y={180}>Z</text><text x={zR} y={180}>Z</text><text x={cx} y={16}>M</text>
          <line x1={thickL} y1={190} x2={thickR} y2={190} stroke="var(--l-int)" strokeWidth={2} /><text x={cx} y={206}>Banda A {g.aBand.toFixed(2)} µm</text>
          {g.iBand > 0.01 && <text x={(zL + thickL) / 2} y={206}>½ I</text>}
          {g.hZone > 0.01 && <text x={cx} y={224} fill="var(--green)">Zona H {g.hZone.toFixed(2)} µm</text>}
          <text x={W - 8} y={224} textAnchor="end" fontSize={11} fill="var(--fg-3)">Banda I total {g.iBand.toFixed(2)} µm</text>
        </g>
      )}
    </svg>
  );
}
