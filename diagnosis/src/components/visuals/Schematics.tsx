import { useId, useMemo, type ReactNode } from 'react';
import type { CtFinding, EcoFinding, MicroscopyId, RxFinding, SmearId, Visual } from '@/engine/types';
import { seeded } from '@/lib/random';
import { EcgView } from './EcgView';

function Frame({ label, children, caption }: { label: string; children: ReactNode; caption: string }) {
  return (
    <figure className="m-0">
      <svg viewBox="0 0 200 200" className="mx-auto block w-full max-w-sm rounded-lg bg-black" role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption className="mt-1 text-xs text-muted">{caption} Esquema didáctico simplificado, no es una imagen de un paciente real.</figcaption>
    </figure>
  );
}

const SIDE = (
  <g fontSize="8" fill="#9aa5b5">
    <text x="6" y="14">D</text>
    <text x="186" y="14">I</text>
  </g>
);

export function RxTorax({ findings }: { findings: RxFinding[] }) {
  const id = useId();
  const f = new Set(findings);
  const hyper = f.has('hiperinsuflacion') || f.has('atrapamiento-aereo');
  const diaY = hyper ? 168 : 158;
  const heartRx = f.has('cardiomegalia') ? 44 : 30;
  const labels = {
    normal: 'sin hallazgos agudos', 'consolidacion-lid': 'consolidación en el lóbulo inferior derecho', 'consolidacion-lii': 'consolidación en el lóbulo inferior izquierdo',
    cardiomegalia: 'cardiomegalia', 'edema-intersticial': 'edema intersticial', 'derrame-bilateral': 'derrame pleural bilateral',
    hiperinsuflacion: 'hiperinsuflación', 'atrapamiento-aereo': 'atrapamiento aéreo', neumoperitoneo: 'aire libre subdiafragmático',
  } as const;
  return (
    <Frame label={`Radiografía de tórax esquemática: ${findings.map((x) => labels[x]).join(', ')}`} caption="Radiografía de tórax PA (convención radiológica: la derecha del paciente a la izquierda de la imagen).">
      <defs>
        <radialGradient id={`${id}l`} cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#1a1a1a" />
          <stop offset="1" stopColor="#3a3a3a" />
        </radialGradient>
        <filter id={`${id}b`}><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <rect width="200" height="200" fill="#5a5a5a" />
      <path d={`M40,40 Q30,${diaY - 40} 36,${diaY} Q70,${diaY - 18} 92,${diaY - 6} L92,40 Q70,26 40,40Z`} fill={`url(#${id}l)`} />
      <path d={`M160,40 Q170,${diaY - 40} 164,${diaY} Q130,${diaY - 18} 108,${diaY - 6} L108,40 Q130,26 160,40Z`} fill={`url(#${id}l)`} />
      <rect x="96" y="20" width="8" height="70" fill="#7a7a7a" />
      <ellipse cx={104} cy={128} rx={heartRx} ry={heartRx * 0.8} fill="#8a8a8a" />
      {[50, 64, 78, 92, 106, 120, 134].map((y) => (
        <g key={y} stroke="#909090" strokeWidth="2" fill="none" opacity="0.5">
          <path d={`M38,${y} Q65,${y - 12} 92,${y + 4}`} />
          <path d={`M162,${y} Q135,${y - 12} 108,${y + 4}`} />
        </g>
      ))}
      {f.has('consolidacion-lid') && <ellipse cx="64" cy="132" rx="22" ry="16" fill="#cfcfcf" opacity="0.75" filter={`url(#${id}b)`} />}
      {f.has('consolidacion-lii') && <ellipse cx="136" cy="132" rx="22" ry="16" fill="#cfcfcf" opacity="0.75" filter={`url(#${id}b)`} />}
      {f.has('edema-intersticial') && (
        <g stroke="#c8c8c8" strokeWidth="1.2" opacity="0.6">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M${i < 7 ? 40 + i * 7 : 100 + (i - 7) * 8},${80 + (i % 3) * 18} l${i < 7 ? 10 : -10},6`} />
          ))}
          <ellipse cx="70" cy="100" rx="22" ry="26" fill="#bdbdbd" opacity="0.3" filter={`url(#${id}b)`} />
          <ellipse cx="130" cy="100" rx="22" ry="26" fill="#bdbdbd" opacity="0.3" filter={`url(#${id}b)`} />
        </g>
      )}
      {f.has('derrame-bilateral') && (
        <g fill="#d0d0d0" opacity="0.85">
          <path d={`M34,${diaY - 22} Q60,${diaY - 10} 90,${diaY - 4} L92,${diaY + 2} L34,${diaY + 2}Z`} />
          <path d={`M166,${diaY - 22} Q140,${diaY - 10} 110,${diaY - 4} L108,${diaY + 2} L166,${diaY + 2}Z`} />
        </g>
      )}
      {f.has('neumoperitoneo') && <path d={`M120,${diaY + 2} Q140,${diaY - 6} 162,${diaY + 2} Q140,${diaY + 6} 120,${diaY + 2}Z`} fill="#111" />}
      <rect y={diaY + 2} width="200" height={200 - diaY} fill="#6a6a6a" />
      {SIDE}
    </Frame>
  );
}

export function TcCraneo({ findings }: { findings: CtFinding[] }) {
  const id = useId();
  const f = new Set(findings);
  return (
    <Frame label={`TC craneal sin contraste esquemática: ${f.has('normal') ? 'sin hallazgos' : f.has('hemorragia') ? 'hemorragia intraparenquimatosa' : 'hipodensidad en territorio de la arteria cerebral media izquierda'}`} caption="TC craneal axial sin contraste (la izquierda del paciente a la derecha de la imagen).">
      <defs><filter id={`${id}b`}><feGaussianBlur stdDeviation="3" /></filter></defs>
      <ellipse cx="100" cy="100" rx="72" ry="86" fill="#eee" />
      <ellipse cx="100" cy="100" rx="65" ry="79" fill="#7c7c7c" />
      <path d="M100,24 L100,176" stroke="#5a5a5a" strokeWidth="2" />
      <path d="M88,90 q-8,12 0,24 M112,90 q8,12 0,24" stroke="#222" strokeWidth="5" fill="none" />
      {f.has('hipodensidad-acm-izq') && <path d="M118,70 Q160,80 160,110 Q150,140 120,128 Z" fill="#555" filter={`url(#${id}b)`} />}
      {f.has('hemorragia') && <ellipse cx="128" cy="104" rx="14" ry="11" fill="#e8e8e8" />}
      {SIDE}
    </Frame>
  );
}

export function Eco({ findings }: { findings: EcoFinding[] }) {
  const id = useId();
  const rnd = useMemo(() => seeded(42), []);
  const speckle = useMemo(() => Array.from({ length: 260 }, () => ({ x: 30 + rnd() * 140, y: 40 + rnd() * 140, o: rnd() * 0.5 })), [rnd]);
  const f = new Set(findings);
  const names: Record<EcoFinding, string> = {
    normal: 'sin hallazgos', 'apendice-engrosado': 'estructura tubular aperistáltica engrosada (imagen en diana)', 'liquido-libre-pelvis': 'líquido libre en pelvis',
    'utero-vacio': 'útero sin saco gestacional intrauterino', 'masa-anexial-der': 'masa anexial derecha', 'riñon-normal': 'riñón de morfología normal',
  };
  return (
    <Frame label={`Ecografía esquemática: ${findings.map((x) => names[x]).join(', ')}`} caption="Ecografía (sector).">
      <defs>
        <clipPath id={`${id}c`}><path d="M100,20 L180,170 Q100,200 20,170 Z" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect width="200" height="200" fill="#2b2b2b" />
        {speckle.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r="1.4" fill="#bbb" opacity={s.o} />)}
        {f.has('apendice-engrosado') && (
          <g><circle cx="100" cy="110" r="22" fill="#d8d8d8" /><circle cx="100" cy="110" r="14" fill="#555" /><circle cx="100" cy="110" r="7" fill="#cfcfcf" /></g>
        )}
        {f.has('liquido-libre-pelvis') && <path d="M40,150 Q100,128 165,150 L170,175 L35,175Z" fill="#050505" />}
        {f.has('utero-vacio') && (
          <g><ellipse cx="96" cy="95" rx="34" ry="24" fill="#8f8f8f" /><path d="M70,95 H122" stroke="#e0e0e0" strokeWidth="2" /></g>
        )}
        {f.has('masa-anexial-der') && <ellipse cx="58" cy="118" rx="13" ry="10" fill="#9a9a9a" stroke="#e6e6e6" strokeWidth="1.5" />}
        {f.has('riñon-normal') && (
          <g><ellipse cx="100" cy="105" rx="40" ry="22" fill="#7a7a7a" /><ellipse cx="100" cy="105" rx="20" ry="9" fill="#d5d5d5" /></g>
        )}
      </g>
      <path d="M100,20 L180,170 Q100,200 20,170 Z" fill="none" stroke="#666" />
    </Frame>
  );
}

export function RxCadera({ findings }: { findings: ('fractura-cuello-izq' | 'normal')[] }) {
  const frac = findings.includes('fractura-cuello-izq');
  return (
    <Frame label={`Radiografía de pelvis esquemática: ${frac ? 'fractura del cuello femoral izquierdo con desplazamiento' : 'sin fracturas'}`} caption="Radiografía AP de pelvis (la izquierda del paciente a la derecha de la imagen).">
      <rect width="200" height="200" fill="#2a2a2a" />
      <path d="M30,60 Q100,20 170,60 L160,100 Q130,110 115,130 L85,130 Q70,110 40,100 Z" fill="#cfcfcf" opacity="0.85" />
      <circle cx="54" cy="112" r="14" fill="#d8d8d8" />
      <path d="M58,120 L74,140 L70,190 L86,190 L86,140 L66,110Z" fill="#d8d8d8" />
      <circle cx="146" cy="112" r="14" fill="#d8d8d8" />
      {frac ? (
        <g>
          <path d="M142,124 L128,146 L134,190 L118,190 L116,146 L134,118Z" fill="#d8d8d8" transform="rotate(8 126 150)" />
          <path d="M136,122 L142,132" stroke="#111" strokeWidth="2.5" />
        </g>
      ) : (
        <path d="M142,120 L126,140 L130,190 L114,190 L114,140 L134,110Z" fill="#d8d8d8" />
      )}
      {SIDE}
    </Frame>
  );
}

export function Microscopia({ organism }: { organism: MicroscopyId }) {
  const items = useMemo(() => {
    const r = seeded(organism.length * 97);
    const out: ReactNode[] = [];
    const purple = '#5b2a86';
    const pink = '#d2477a';
    for (let i = 0; i < 18; i++) {
      const cx = 40 + r() * 120;
      const cy = 40 + r() * 120;
      if (Math.hypot(cx - 100, cy - 100) > 70) continue;
      switch (organism) {
        case 'cocos-gram-pos-racimos':
          for (let k = 0; k < 7; k++) out.push(<circle key={`${i}-${k}`} cx={cx + (r() - 0.5) * 10} cy={cy + (r() - 0.5) * 10} r="2.2" fill={purple} />);
          break;
        case 'cocos-gram-pos-cadenas':
          for (let k = 0; k < 6; k++) out.push(<circle key={`${i}-${k}`} cx={cx + k * 4.4} cy={cy + Math.sin(k) * 2} r="2.1" fill={purple} />);
          break;
        case 'diplococos-gram-pos':
          out.push(<g key={i} fill={purple}><ellipse cx={cx} cy={cy} rx="2.8" ry="1.9" transform={`rotate(30 ${cx} ${cy})`} /><ellipse cx={cx + 5} cy={cy + 3} rx="2.8" ry="1.9" transform={`rotate(30 ${cx + 5} ${cy + 3})`} /></g>);
          break;
        case 'diplococos-gram-neg':
          out.push(<g key={i} fill={pink}><path d={`M${cx},${cy} a2.6,3 0 1,1 0,6Z`} /><path d={`M${cx + 1.5},${cy} a2.6,3 0 1,0 0,6Z`} /></g>);
          break;
        case 'bacilos-gram-neg':
          out.push(<rect key={i} x={cx} y={cy} width="8" height="3" rx="1.5" fill={pink} transform={`rotate(${r() * 180} ${cx} ${cy})`} />);
          break;
        case 'levaduras':
          out.push(<g key={i} fill={purple}><ellipse cx={cx} cy={cy} rx="4" ry="3" /><ellipse cx={cx + 5} cy={cy - 2} rx="2" ry="1.6" /></g>);
          break;
      }
    }
    return out;
  }, [organism]);
  const label: Record<MicroscopyId, string> = {
    'cocos-gram-pos-racimos': 'cocos grampositivos en racimos', 'cocos-gram-pos-cadenas': 'cocos grampositivos en cadenas', 'diplococos-gram-pos': 'diplococos grampositivos lanceolados',
    'diplococos-gram-neg': 'diplococos gramnegativos', 'bacilos-gram-neg': 'bacilos gramnegativos', levaduras: 'levaduras',
  };
  return (
    <Frame label={`Tinción de Gram esquemática: ${label[organism]}`} caption="Tinción de Gram, objetivo de inmersión (morado = grampositivo; rosa = gramnegativo).">
      <circle cx="100" cy="100" r="78" fill="#f4dfe6" />
      {[[70, 80], [130, 120], [90, 140], [120, 66]].map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y} r="8" fill="#e9b3c6" /><path d={`M${x! - 3},${y} q3,-4 6,0 q-3,4 -6,0`} fill="#7d3c98" /></g>
      ))}
      {items}
      <circle cx="100" cy="100" r="78" fill="none" stroke="#000" strokeWidth="4" />
    </Frame>
  );
}

export function Frotis({ finding }: { finding: SmearId }) {
  const cells = useMemo(() => {
    const r = seeded(finding.length * 31 + 3);
    const out: ReactNode[] = [];
    for (let i = 0; i < 40; i++) {
      const cx = 30 + r() * 140;
      const cy = 30 + r() * 140;
      if (Math.hypot(cx - 100, cy - 100) > 72) continue;
      if (finding === 'esquistocitos' && i % 4 === 0) {
        out.push(<path key={i} d={`M${cx},${cy} l7,-3 l-2,7 z`} fill="#d9534f" />);
        continue;
      }
      const small = finding === 'microcitosis-hipocromia';
      const rr = small ? 5 : 7;
      out.push(
        <g key={i}>
          <circle cx={cx} cy={cy} r={rr} fill="#d9534f" />
          <circle cx={cx} cy={cy} r={rr * (small ? 0.65 : 0.35)} fill="#f3c7c4" />
        </g>,
      );
    }
    if (finding === 'blastos') {
      for (const [x, y] of [[80, 90], [125, 115], [100, 140]] as const) {
        out.push(<g key={`b${x}`}><circle cx={x} cy={y} r="15" fill="#b9c7ea" /><circle cx={x} cy={y} r="12" fill="#5d4b9a" /><circle cx={x + 3} cy={y - 3} r="2.2" fill="#8c7cc4" /><path d={`M${x - 6},${y + 2} l10,-6`} stroke="#d9534f" strokeWidth="1.2" /></g>);
      }
    }
    return out;
  }, [finding]);
  const label: Record<SmearId, string> = {
    normal: 'hematíes normocíticos y normocrómicos', 'microcitosis-hipocromia': 'hematíes pequeños con palidez central aumentada (microcitosis e hipocromía)',
    blastos: 'células grandes inmaduras de núcleo prominente con nucléolo (blastos) y un bastón de Auer', esquistocitos: 'hematíes fragmentados (esquistocitos)',
  };
  return (
    <Frame label={`Frotis de sangre periférica esquemático: ${label[finding]}`} caption="Frotis de sangre periférica (tinción tipo Wright-Giemsa).">
      <circle cx="100" cy="100" r="78" fill="#f6ecef" />
      {cells}
      <circle cx="100" cy="100" r="78" fill="none" stroke="#000" strokeWidth="4" />
    </Frame>
  );
}

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'ecg': return <EcgView spec={visual.ecg} />;
    case 'rx-torax': return <RxTorax findings={visual.findings} />;
    case 'tc-craneo': return <TcCraneo findings={visual.findings} />;
    case 'eco': return <Eco findings={visual.findings} />;
    case 'rx-cadera': return <RxCadera findings={visual.findings} />;
    case 'microscopia': return <Microscopia organism={visual.organism} />;
    case 'frotis': return <Frotis finding={visual.finding} />;
  }
}
