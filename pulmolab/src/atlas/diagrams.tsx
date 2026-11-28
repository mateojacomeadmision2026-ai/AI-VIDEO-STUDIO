import { R, L, type DiagramDef } from './DiagramKit';
import { FICHAS } from '../content';

const C = {
  lsd: 'var(--lob-sd)', lm: 'var(--lob-m)', lid: 'var(--lob-id)', lsi: 'var(--lob-si)', lii: 'var(--lob-ii)',
  airway: '#e8e2d0', airwayStroke: '#9c8f6a', art: 'var(--pulm-art)', vein: 'var(--pulm-vein)', bronchial: 'var(--bronch)',
  muscle: '#c96b5c', nerve: '#e0b400', node: '#5aa469', pleuraP: '#3b82c4', pleuraV: '#d06a8c', cav: 'rgba(59,130,196,0.16)',
  region: 'var(--region)', stroke: 'var(--region-stroke)', cart: '#cfd8dc', cartStroke: '#7d8b93',
};
const sw = { stroke: C.stroke, strokeWidth: 1.2 };

// ---------------------------------------------------------------------------
const RL = 'M130,58 C96,62 62,120 50,200 C40,268 38,330 44,372 C82,352 130,348 172,364 C176,300 168,242 176,182 C180,132 166,74 130,58 Z';
const LL = 'M270,58 C304,62 338,120 350,200 C360,268 362,330 356,372 C322,354 284,350 258,366 C246,340 262,322 258,304 C252,284 228,276 228,246 C226,214 222,184 224,170 C220,130 234,74 270,58 Z';

function AtlasAnterior() {
  const bronchus = (d: string, w: number) => <path d={d} stroke={C.airwayStroke} strokeWidth={w + 2} strokeLinecap="round" fill="none" />;
  const bronchusIn = (d: string, w: number) => <path d={d} stroke={C.airway} strokeWidth={w} strokeLinecap="round" fill="none" />;
  const B = ({ id, d, w }: { id: string; d: string; w: number }) => <R id={id}>{bronchus(d, w)}{bronchusIn(d, w)}</R>;
  return (
    <>
      <defs>
        <clipPath id="clip-rl"><path d={RL} /></clipPath>
        <clipPath id="clip-ll"><path d={LL} /></clipPath>
      </defs>
      <ellipse cx="214" cy="300" rx="52" ry="56" className="ref" />
      <text x="214" y="304" textAnchor="middle" className="note">corazón (ref.)</text>
      <g clipPath="url(#clip-rl)">
        <R id="lobulo-superior-derecho"><path d="M0,0 H200 V210 L44,226 L0,226 Z" fill={C.lsd} {...sw} /></R>
        <R id="lobulo-medio"><path d="M200,210 L44,226 L150,392 L200,392 Z" fill={C.lm} {...sw} /></R>
        <R id="lobulo-inferior-derecho"><path d="M0,226 L44,226 L150,392 L0,392 Z" fill={C.lid} {...sw} /></R>
        <R id="cisura-horizontal"><path d="M200,210 L44,226" stroke="#4a4f5c" strokeWidth={4} fill="none" /></R>
        <R id="cisura-oblicua-d"><path d="M44,226 L150,392" stroke="#4a4f5c" strokeWidth={4} fill="none" /></R>
      </g>
      <g clipPath="url(#clip-ll)">
        <R id="lobulo-superior-izquierdo"><path d="M200,0 H400 V206 L352,206 L262,392 L200,392 Z" fill={C.lsi} {...sw} /></R>
        <R id="lobulo-inferior-izquierdo"><path d="M400,206 L352,206 L262,392 L400,392 Z" fill={C.lii} {...sw} /></R>
        <R id="cisura-oblicua-i"><path d="M352,206 L262,392" stroke="#4a4f5c" strokeWidth={4} fill="none" /></R>
      </g>
      <path d={RL} className="outline" />
      <path d={LL} className="outline" />
      <R id="traquea">
        <rect x="192" y="12" width="16" height="132" rx="6" fill={C.airway} stroke={C.airwayStroke} />
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M193,${22 + i * 11} h14`} stroke={C.airwayStroke} strokeWidth={1} />)}
      </R>
      <B id="bronq-principal-d" d="M197,144 L175,177" w={10} />
      <B id="bronq-lobar-sup-d" d="M181,168 L150,150" w={6} />
      <B id="bronquio-intermedio" d="M175,177 L167,214" w={8} />
      <B id="bronq-lobar-medio" d="M169,206 L150,234" w={5} />
      <B id="bronq-lobar-inf-d" d="M167,214 L160,266" w={7} />
      <B id="bronq-principal-i" d="M203,144 L233,186" w={9} />
      <B id="bronq-lobar-sup-i" d="M233,186 L258,168" w={6} />
      <B id="bronq-lingular" d="M252,172 L262,216" w={4} />
      <B id="bronq-lobar-inf-i" d="M233,186 L246,252" w={7} />
      <R id="carina"><circle cx="200" cy="145" r="5" fill="#bfae86" stroke={C.airwayStroke} /></R>
      <R id="diafragma"><path d="M18,388 C60,336 130,334 196,374 C250,344 330,340 384,392 L384,406 C330,356 250,360 196,390 C130,350 60,352 18,404 Z" fill={C.muscle} opacity={0.9} /></R>
      <L x={110} y={130} tx={20} ty={40} text="Lóbulo superior derecho" anchor="start" />
      <L x={150} y={260} tx={20} ty={300} text="Lóbulo medio" anchor="start" />
      <L x={70} y={320} tx={20} ty={345} text="Lóbulo inferior derecho" anchor="start" />
      <L x={300} y={130} tx={398} ty={40} text="Lóbulo superior izquierdo" anchor="end" />
      <L x={330} y={320} tx={398} ty={345} text="Lóbulo inferior izquierdo" anchor="end" />
      <L x={120} y={215} tx={20} ty={196} text="Cisura horizontal" anchor="start" />
      <L x={90} y={297} tx={20} ty={275} text="Cisura oblicua" anchor="start" />
      <L x={318} y={276} tx={398} ty={260} text="Cisura oblicua" anchor="end" />
      <L x={256} y={340} tx={300} ty={322} text="Língula" anchor="start" />
      <L x={207} y={60} tx={250} ty={22} text="Tráquea" anchor="start" />
      <L x={200} y={145} tx={250} ty={120} text="Carina" anchor="start" />
      <L x={60} y={375} tx={40} ty={414} text="Diafragma" anchor="start" />
      <text x="8" y="14" className="note">D (derecha del paciente)</text>
      <text x="392" y="14" className="note" textAnchor="end">I</text>
    </>
  );
}

// ---------------------------------------------------------------------------
function ViasSuperiores() {
  return (
    <>
      <path d="M60,40 C120,10 230,14 270,60 C300,100 300,160 280,200 L250,250 L240,420" className="ref" />
      <path d="M60,40 C40,70 34,100 40,120" className="ref" />
      <R id="nariz"><path d="M40,120 C30,150 28,170 44,182 C50,186 58,184 60,178 C58,160 54,140 62,112 Z" fill="#f0c9b4" {...sw} /></R>
      <R id="cavidad-nasal"><path d="M58,178 C60,150 80,112 112,96 L172,110 L174,178 L70,190 Z" fill={C.region} {...sw} /></R>
      <R id="cornetes-nasales">
        <path d="M118,112 C135,108 150,112 162,122 C145,125 130,123 118,118 Z" fill="#e9b8a8" {...sw} />
        <path d="M95,128 C120,122 150,128 168,142 C145,147 118,143 95,136 Z" fill="#e9b8a8" {...sw} />
        <path d="M80,153 C112,147 150,153 170,167 C145,171 110,169 80,163 Z" fill="#e9b8a8" {...sw} />
      </R>
      <R id="senos-paranasales">
        <path d="M96,60 C108,50 126,54 128,72 C120,84 104,86 96,76 Z" fill="#cfe3f5" {...sw} />
        <path d="M178,96 C194,88 214,96 214,112 C204,126 186,126 178,114 Z" fill="#cfe3f5" {...sw} />
      </R>
      <ellipse cx="112" cy="176" rx="24" ry="12" className="ref" />
      <path d="M70,192 L172,182" stroke={C.stroke} strokeWidth={3} />
      <text x="96" y="204" className="note">paladar duro</text>
      <path d="M80,230 C110,206 160,206 182,232 C176,250 120,262 80,250 Z" className="ref" />
      <text x="110" y="240" className="note">lengua (ref.)</text>
      <R id="faringe">
        <path d="M174,110 L214,104 L216,180 L176,180 Z" fill="#d7e6d2" {...sw} />
        <path d="M176,180 L216,180 L218,252 L186,252 Z" fill="#c7ddc0" {...sw} />
        <path d="M198,252 L218,252 L220,332 L202,332 Z" fill="#b6d3ae" {...sw} />
      </R>
      <R id="epiglotis"><path d="M182,232 C192,236 196,248 194,262 L187,262 C187,250 182,242 175,238 Z" fill="#f3e3a6" {...sw} /></R>
      <R id="laringe"><path d="M160,262 L196,258 L200,332 L166,336 Z" fill={C.cart} stroke={C.cartStroke} /></R>
      <R id="pliegues-vocales"><path d="M164,296 L198,293" stroke="#fff4d6" strokeWidth={5} strokeLinecap="round" /><path d="M164,296 L198,293" stroke={C.cartStroke} strokeWidth={1} /></R>
      <R id="traquea"><path d="M166,336 L200,332 L200,424 L170,424 Z" fill={C.airway} stroke={C.airwayStroke} />{[350, 366, 382, 398, 414].map((y) => <path key={y} d={`M168,${y} h31`} stroke={C.airwayStroke} />)}</R>
      <path d="M202,332 L220,332 L222,424 L202,424" className="ref" />
      <text x="226" y="410" className="note">esófago</text>
      <L x={42} y={150} tx={14} ty={226} text="Nariz" anchor="start" />
      <L x={140} y={185} tx={20} ty={270} text="Cavidad nasal" anchor="start" />
      <L x={150} y={138} tx={250} ty={120} text="Cornetes" anchor="start" />
      <L x={112} y={66} tx={70} ty={30} text="Seno frontal" anchor="end" />
      <L x={196} y={108} tx={250} ty={92} text="Seno esfenoidal" anchor="start" />
      <L x={124} y={176} tx={250} ty={178} text="Seno maxilar (lateral)" anchor="start" />
      <L x={206} y={140} tx={250} ty={150} text="Nasofaringe" anchor="start" />
      <L x={204} y={215} tx={250} ty={210} text="Orofaringe" anchor="start" />
      <L x={210} y={300} tx={250} ty={290} text="Laringofaringe" anchor="start" />
      <L x={188} y={246} tx={250} ty={240} text="Epiglotis" anchor="start" />
      <L x={170} y={318} tx={100} ty={318} text="Laringe" anchor="end" />
      <L x={180} y={295} tx={100} ty={295} text="Pliegues vocales" anchor="end" />
      <L x={180} y={390} tx={100} ty={390} text="Tráquea" anchor="end" />
    </>
  );
}

// ---------------------------------------------------------------------------
function Laringe() {
  return (
    <>
      <text x="135" y="16" textAnchor="middle" className="note">Vista anterior</text>
      <text x="300" y="16" textAnchor="middle" className="note">Vista superior de la glotis (anterior arriba)</text>
      <path d="M70,44 C100,32 170,32 200,44" className="ref" strokeWidth={3} />
      <text x="208" y="44" className="note">hioides</text>
      <R id="epiglotis"><path d="M118,52 C120,32 150,32 152,52 L146,82 L124,82 Z" fill="#f3e3a6" {...sw} /></R>
      <R id="cartilago-tiroides"><path d="M80,72 L125,72 L135,84 L145,72 L190,72 L176,152 L135,174 L94,152 Z" fill={C.cart} stroke={C.cartStroke} strokeWidth={1.4} /></R>
      <path d="M102,174 L168,174" className="ref" />
      <text x="176" y="178" className="note">membrana cricotiroidea</text>
      <R id="cartilago-cricoides"><path d="M100,184 L170,184 L172,206 L98,206 Z" fill={C.cart} stroke={C.cartStroke} strokeWidth={1.4} /></R>
      <R id="traquea"><rect x="104" y="212" width="62" height="110" rx="6" fill={C.airway} stroke={C.airwayStroke} />{[226, 244, 262, 280, 298, 316].map((y) => <path key={y} d={`M106,${y} h58`} stroke={C.airwayStroke} />)}</R>
      <ellipse cx="300" cy="180" rx="68" ry="96" className="ref" />
      <R id="epiglotis"><path d="M258,98 C270,80 330,80 342,98 C330,108 270,108 258,98 Z" fill="#f3e3a6" {...sw} /></R>
      <path d="M262,126 L278,236 M338,126 L322,236" className="ref" />
      <text x="234" y="150" className="note" textAnchor="end">pliegue vestibular</text>
      <R id="pliegues-vocales">
        <path d="M300,116 L272,236" stroke="#fff4d6" strokeWidth={8} strokeLinecap="round" />
        <path d="M300,116 L328,236" stroke="#fff4d6" strokeWidth={8} strokeLinecap="round" />
        <path d="M300,116 L272,236 M300,116 L328,236" stroke={C.cartStroke} strokeWidth={1} fill="none" />
      </R>
      <R id="cartilagos-aritenoides">
        <path d="M256,236 L284,232 L278,266 Z" fill={C.cart} stroke={C.cartStroke} />
        <path d="M344,236 L316,232 L322,266 Z" fill={C.cart} stroke={C.cartStroke} />
      </R>
      <path d="M262,270 C280,284 320,284 338,270" className="ref" strokeWidth={3} />
      <L x={135} y={50} tx={40} ty={40} text="Epiglotis" anchor="start" />
      <L x={150} y={120} tx={30} ty={110} text="Cartílago tiroides" anchor="start" />
      <L x={110} y={195} tx={30} ty={195} text="Cartílago cricoides" anchor="start" />
      <L x={135} y={270} tx={30} ty={270} text="Tráquea" anchor="start" />
      <L x={300} y={190} tx={300} ty={196} text="Rima glótica" anchor="middle" />
      <L x={286} y={176} tx={250} ty={310} text="Pliegues vocales" anchor="end" />
      <L x={270} y={250} tx={250} ty={330} text="Aritenoides" anchor="end" />
      <text x="300" y="300" textAnchor="middle" className="note">lámina del cricoides (posterior)</text>
    </>
  );
}

// ---------------------------------------------------------------------------
function Hilio() {
  const ring = (cx: number, cy: number, r: number) => (
    <><circle cx={cx} cy={cy} r={r} fill={C.airway} stroke={C.airwayStroke} strokeWidth={2} /><circle cx={cx} cy={cy} r={r * 0.55} fill="var(--bg-elev)" /></>
  );
  return (
    <>
      <text x="105" y="16" textAnchor="middle" className="note">Pulmón derecho, cara medial</text>
      <text x="315" y="16" textAnchor="middle" className="note">Pulmón izquierdo, cara medial</text>
      <text x="20" y="290" className="note">← anterior</text>
      <text x="400" y="290" className="note" textAnchor="end">anterior →</text>
      <R id="pulmon-derecho"><path d="M110,28 C70,38 40,110 38,180 C36,230 50,262 70,272 L172,264 C180,220 184,150 172,90 C164,52 140,26 110,28 Z" fill={C.lsd} opacity={0.45} {...sw} /></R>
      <R id="pulmon-izquierdo"><path d="M310,28 C350,38 380,110 382,180 C384,230 370,262 350,272 L248,264 C254,230 262,214 280,206 C262,190 238,150 248,90 C256,52 280,26 310,28 Z" fill={C.lsi} opacity={0.45} {...sw} /></R>
      <R id="hilio-pulmonar"><ellipse cx="112" cy="158" rx="46" ry="66" fill="none" stroke={C.stroke} strokeDasharray="5 3" strokeWidth={2} /></R>
      <R id="hilio-pulmonar"><ellipse cx="318" cy="150" rx="44" ry="64" fill="none" stroke={C.stroke} strokeDasharray="5 3" strokeWidth={2} /></R>
      <R id="bronq-lobar-sup-d">{ring(126, 110, 10)}</R>
      <R id="bronquio-intermedio">{ring(132, 150, 12)}</R>
      <R id="arteria-pulmonar-d"><circle cx="100" cy="134" r="13" fill={C.art} /></R>
      <R id="venas-pulmonares-d"><circle cx="86" cy="172" r="10" fill={C.vein} /><circle cx="108" cy="204" r="10" fill={C.vein} /></R>
      <R id="ganglios-broncopulmonares"><circle cx="146" cy="126" r="5" fill={C.node} /><circle cx="322" cy="122" r="5" fill={C.node} /></R>
      <R id="arterias-bronquiales"><circle cx="146" cy="160" r="3.5" fill={C.bronchial} /><circle cx="300" cy="150" r="3.5" fill={C.bronchial} /></R>
      <R id="ligamento-pulmonar"><path d="M112,218 L112,262" stroke={C.stroke} strokeWidth={4} /><path d="M318,210 L318,256" stroke={C.stroke} strokeWidth={4} /></R>
      <R id="arteria-pulmonar-i"><circle cx="330" cy="106" r="13" fill={C.art} /></R>
      <R id="bronq-principal-i">{ring(310, 140, 12)}</R>
      <R id="venas-pulmonares-i"><circle cx="346" cy="152" r="10" fill={C.vein} /><circle cx="330" cy="192" r="10" fill={C.vein} /></R>
      <R id="nervio-frenico"><path d="M56,40 L56,262" stroke={C.nerve} strokeWidth={3} /><path d="M368,40 L368,262" stroke={C.nerve} strokeWidth={3} /></R>
      <R id="nervio-vago"><path d="M168,40 L168,262" stroke="#8a6d00" strokeWidth={3} strokeDasharray="6 3" /><path d="M262,40 L262,262" stroke="#8a6d00" strokeWidth={3} strokeDasharray="6 3" /></R>
      <L x={126} y={100} tx={150} ty={44} text="B. lobar sup. (eparterial)" anchor="middle" />
      <L x={100} y={134} tx={20} ty={110} text="A. pulmonar D" anchor="start" />
      <L x={132} y={150} tx={190} ty={196} text="B. intermedio" anchor="start" />
      <L x={86} y={172} tx={20} ty={230} text="Venas pulmonares" anchor="start" />
      <L x={330} y={106} tx={260} ty={44} text="A. pulmonar I" anchor="middle" />
      <L x={310} y={140} tx={232} ty={96} text="Bronquio principal I" anchor="end" />
      <L x={346} y={152} tx={400} ty={230} text="Venas pulmonares" anchor="end" />
      <L x={56} y={70} tx={40} ty={30} text="N. frénico (anterior)" anchor="start" />
      <L x={262} y={70} tx={232} ty={70} text="N. vago (posterior)" anchor="end" />
      <L x={112} y={240} tx={150} ty={284} text="Lig. pulmonar" anchor="start" />
    </>
  );
}

// ---------------------------------------------------------------------------
const SEG_LAYOUT: { lobe: string; color: string; x: number; y: number; w: number; label: string; rows: { id: string; label: string; x: number; y: number; w: number; h: number }[] }[] = [
  { lobe: 'lobulo-superior-derecho', color: C.lsd, x: 20, y: 30, w: 180, label: 'Lóbulo superior D', rows: [
    { id: 'seg-d-1', label: 'S1 apical', x: 20, y: 44, w: 180, h: 28 },
    { id: 'seg-d-2', label: 'S2 posterior', x: 20, y: 74, w: 89, h: 48 },
    { id: 'seg-d-3', label: 'S3 anterior', x: 111, y: 74, w: 89, h: 48 }] },
  { lobe: 'lobulo-medio', color: C.lm, x: 20, y: 128, w: 180, label: 'Lóbulo medio', rows: [
    { id: 'seg-d-4', label: 'S4 lateral', x: 20, y: 142, w: 89, h: 40 },
    { id: 'seg-d-5', label: 'S5 medial', x: 111, y: 142, w: 89, h: 40 }] },
  { lobe: 'lobulo-inferior-derecho', color: C.lid, x: 20, y: 188, w: 180, label: 'Lóbulo inferior D', rows: [
    { id: 'seg-d-6', label: 'S6 superior', x: 20, y: 202, w: 180, h: 28 },
    { id: 'seg-d-7', label: 'S7', x: 20, y: 232, w: 44, h: 70 },
    { id: 'seg-d-8', label: 'S8', x: 66, y: 232, w: 44, h: 70 },
    { id: 'seg-d-9', label: 'S9', x: 112, y: 232, w: 43, h: 70 },
    { id: 'seg-d-10', label: 'S10', x: 157, y: 232, w: 43, h: 70 }] },
  { lobe: 'lobulo-superior-izquierdo', color: C.lsi, x: 220, y: 30, w: 180, label: 'Lóbulo superior I', rows: [
    { id: 'seg-i-1-2', label: 'S1+2 apicoposterior', x: 220, y: 44, w: 180, h: 38 },
    { id: 'seg-i-3', label: 'S3 anterior', x: 220, y: 84, w: 180, h: 32 },
    { id: 'seg-i-4', label: 'S4 lingular sup.', x: 220, y: 118, w: 180, h: 30 },
    { id: 'seg-i-5', label: 'S5 lingular inf.', x: 220, y: 150, w: 180, h: 32 }] },
  { lobe: 'lobulo-inferior-izquierdo', color: C.lii, x: 220, y: 188, w: 180, label: 'Lóbulo inferior I', rows: [
    { id: 'seg-i-6', label: 'S6 superior', x: 220, y: 202, w: 180, h: 28 },
    { id: 'seg-i-7-8', label: 'S7+8', x: 220, y: 232, w: 59, h: 70 },
    { id: 'seg-i-9', label: 'S9', x: 281, y: 232, w: 59, h: 70 },
    { id: 'seg-i-10', label: 'S10', x: 342, y: 232, w: 58, h: 70 }] },
];

function Segmentos() {
  return (
    <>
      <text x="110" y="18" textAnchor="middle" className="note">Pulmón derecho (10)</text>
      <text x="310" y="18" textAnchor="middle" className="note">Pulmón izquierdo (8–10)</text>
      {SEG_LAYOUT.map((g) => (
        <g key={g.lobe}>
          <R id={g.lobe}><rect x={g.x} y={g.y} width={g.w} height={12} rx={4} fill={g.color} stroke={C.stroke} /><text x={g.x + 6} y={g.y + 9.5} className="label">{g.label}</text></R>
          {g.rows.map((s, i) => (
            <R key={s.id} id={s.id}>
              <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={6} fill={g.color} opacity={i % 2 ? 0.8 : 1} stroke={C.stroke} />
              <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 4} textAnchor="middle" className="label">{s.label}</text>
            </R>
          ))}
        </g>
      ))}
      <rect x="216" y="114" width="188" height="72" rx="8" fill="none" stroke={C.stroke} strokeDasharray="4 3" />
      <text x="404" y="196" textAnchor="end" className="note">língula (S4–S5)</text>
      <text x="20" y="318" className="note">Basales D: S7 medial · S8 anterior · S9 lateral · S10 posterior. Izq.: S7+8 anteromedial.</text>
    </>
  );
}

// ---------------------------------------------------------------------------
const TREE_SHORT: Record<string, string> = {
  traquea: 'Tráquea', 'bronq-principal-d': 'BPD', 'bronq-principal-i': 'BPI', 'bronq-lobar-sup-d': 'LSD', 'bronquio-intermedio': 'BI',
  'bronq-lobar-medio': 'LM', 'bronq-lobar-inf-d': 'LID', 'bronq-lobar-sup-i': 'LSI', 'bronq-lingular': 'Ling.', 'bronq-lobar-inf-i': 'LII',
};

/** Árbol bronquial generado a partir de las relaciones padre–hijo de las fichas. */
export function treeLayout() {
  const nodes = FICHAS.filter((f) => f.categoria === 'bronquio' && f.id !== 'carina');
  const children = (id: string) => nodes.filter((n) => n.padre === id);
  const order = (n: (typeof nodes)[number]) => (n.lado === 'derecho' ? 0 : 1) * 100 + (parseInt((n.codigo ?? '').replace(/\D/g, ''), 10) || 0);
  const pos: Record<string, { x: number; y: number }> = {};
  let leaf = 0;
  const visit = (id: string, depth: number): number => {
    const ch = children(id).sort((a, b) => {
      // derecha antes que izquierda; dentro de un lado, orden por código/lóbulo
      if (a.lado !== b.lado) return a.lado === 'derecho' ? -1 : 1;
      const ka = a.codigo ? order(a) : (a.generacion ?? 0) * 10;
      const kb = b.codigo ? order(b) : (b.generacion ?? 0) * 10;
      return ka - kb;
    });
    let x: number;
    if (!ch.length) { x = 22 + leaf * 22 + (leaf >= 10 ? 14 : 0); leaf++; }
    else { const xs = ch.map((c) => visit(c.id, depth + 1)); x = (Math.min(...xs) + Math.max(...xs)) / 2; }
    pos[id] = { x, y: 26 + depth * 62 };
    return x;
  };
  visit('traquea', 0);
  return { nodes, pos };
}

function ArbolBronquial() {
  const { nodes, pos } = treeLayout();
  return (
    <>
      {nodes.filter((n) => n.padre && pos[n.padre]).map((n) => (
        <path key={`e-${n.id}`} d={`M${pos[n.padre!].x},${pos[n.padre!].y} L${pos[n.id].x},${pos[n.id].y}`} stroke={C.airwayStroke} strokeWidth={n.codigo ? 2 : 4} />
      ))}
      {nodes.map((n) => {
        const p = pos[n.id];
        if (!p) return null;
        const leafNode = !!n.codigo;
        return (
          <R key={n.id} id={n.id}>
            <circle cx={p.x} cy={p.y} r={leafNode ? 6 : 9} fill={n.lado === 'derecho' ? C.lsd : n.lado === 'izquierdo' ? C.lsi : C.airway} stroke={C.airwayStroke} strokeWidth={1.5} />
            <text x={p.x} y={leafNode ? p.y + 18 : p.y - 13} textAnchor="middle" className="label" style={{ fontSize: leafNode ? 9 : 11 }}>{leafNode ? n.codigo : TREE_SHORT[n.id] ?? n.id}</text>
          </R>
        );
      })}
      <text x="10" y="320" className="note">Esquema topológico generado desde los datos (no proporcional). Derecha del paciente a la izquierda.</text>
    </>
  );
}

// ---------------------------------------------------------------------------
function Acino() {
  const alvs = (cx: number, cy: number) => [[-12, -8], [0, -14], [12, -8], [14, 6], [2, 14], [-12, 8], [0, 0]].map(([dx, dy], i) => <circle key={i} cx={cx + dx} cy={cy + dy} r={9} fill="#f7d6d0" stroke={C.stroke} />);
  return (
    <>
      <R id="acino-pulmonar"><path d="M112,30 C220,10 400,30 410,150 C400,270 220,290 112,270 C96,210 96,90 112,30 Z" fill="rgba(160,160,170,0.08)" stroke={C.stroke} strokeDasharray="6 4" strokeWidth={1.5} /></R>
      <R id="bronquiolos"><path d="M6,150 L52,150" stroke={C.airwayStroke} strokeWidth={16} strokeLinecap="round" /><path d="M6,150 L52,150" stroke="#efe5c6" strokeWidth={12} strokeLinecap="round" /></R>
      <R id="bronquiolo-terminal"><path d="M52,150 L118,150" stroke={C.airwayStroke} strokeWidth={13} /><path d="M52,150 L118,150" stroke="#f3eccf" strokeWidth={9} /></R>
      <R id="bronquiolo-respiratorio">
        <path d="M118,150 L190,96 M118,150 L190,204" stroke={C.airwayStroke} strokeWidth={9} strokeLinecap="round" />
        <path d="M118,150 L190,96 M118,150 L190,204" stroke="#f6efd8" strokeWidth={6} strokeLinecap="round" />
        {[[146, 122], [168, 106], [146, 178], [168, 194]].map(([x, y], i) => <circle key={i} cx={x} cy={y - 8} r={6} fill="#f7d6d0" stroke={C.stroke} />)}
      </R>
      <R id="conductos-alveolares">
        <path d="M190,96 L270,62 M190,96 L270,128 M190,204 L270,172 M190,204 L270,238" stroke="#e7b9b0" strokeWidth={10} strokeLinecap="round" />
      </R>
      <R id="alveolo"><g>{alvs(300, 56)}{alvs(300, 130)}{alvs(300, 172)}{alvs(300, 244)}</g></R>
      <L x={30} y={150} tx={20} ty={120} text="Bronquiolo" anchor="start" />
      <L x={86} y={150} tx={60} ty={190} text="B. terminal" anchor="start" />
      <L x={150} y={124} tx={130} ty={60} text="B. respiratorios" anchor="middle" />
      <L x={232} y={80} tx={232} ty={30} text="Conductos alveolares" anchor="middle" />
      <L x={300} y={130} tx={360} ty={110} text="Sacos y alvéolos" anchor="start" />
      <L x={404} y={150} tx={404} ty={286} text="Acino" anchor="end" />
      <text x="10" y="296" className="note">Zona de conducción → | ← zona respiratoria (generaciones ~17–23)</text>
    </>
  );
}

// ---------------------------------------------------------------------------
function Barrera() {
  return (
    <>
      <R id="alveolo"><rect x="10" y="10" width="400" height="104" rx="8" fill="#eaf3fb" stroke={C.stroke} /></R>
      <text x="200" y="30" textAnchor="middle" className="note">luz alveolar (aire)</text>
      <R id="macrofago-alveolar"><path d="M300,46 C320,34 350,40 352,60 C356,80 330,92 310,84 C290,78 284,56 300,46 Z" fill="#c9b6e4" stroke={C.stroke} /><circle cx="320" cy="62" r="7" fill="#7c5fb0" /></R>
      <R id="surfactante"><path d="M10,116 L410,116" stroke="#e0a800" strokeWidth={3} /></R>
      <R id="neumocito-1"><path d="M96,118 L410,118 L410,126 L96,126 Z" fill="#f4c7b8" stroke={C.stroke} /><ellipse cx="220" cy="122" rx="18" ry="4" fill="#b5634c" /></R>
      <R id="neumocito-2">
        <path d="M14,118 L96,118 L96,126 C96,140 86,146 56,146 C26,146 14,140 14,126 Z M18,74 C30,64 82,64 92,76 L96,118 L14,118 Z" fill="#f1b59e" stroke={C.stroke} />
        {[[34, 92], [52, 86], [70, 94], [44, 106], [64, 108]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#fff4dc" stroke="#c48c64" />)}
        <ellipse cx="56" cy="130" rx="10" ry="6" fill="#b5634c" />
      </R>
      <R id="barrera-alveolocapilar">
        <path d="M96,128 L410,128" stroke="#6b7b8c" strokeWidth={2} />
        <path d="M14,136 L410,136 L410,142 L14,142 Z" fill="#f6dada" stroke={C.stroke} />
        <path d="M388,114 L398,114 L398,144 L388,144" fill="none" stroke="var(--fg)" strokeWidth={1.5} />
      </R>
      <rect x="10" y="144" width="400" height="90" fill="#fbe9e9" stroke={C.stroke} />
      {[[60, 190], [150, 182], [240, 196], [330, 186]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="26" ry="14" fill="#d8473b" opacity={0.85} />)}
      <text x="200" y="226" textAnchor="middle" className="note">luz capilar (eritrocitos)</text>
      <path d="M140,60 L140,180" stroke="var(--pulm-art)" strokeWidth={2} markerEnd="url(#arr)" />
      <path d="M250,180 L250,60" stroke="#888" strokeWidth={2} markerEnd="url(#arr)" />
      <defs><marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)" /></marker></defs>
      <text x="146" y="70" className="note">O2</text>
      <text x="256" y="70" className="note">CO2</text>
      <L x={160} y={116} tx={150} ty={252} text="Surfactante" anchor="end" />
      <L x={260} y={122} tx={260} ty={252} text="Neumocito I" anchor="middle" />
      <L x={56} y={100} tx={20} ty={252} text="Neumocito II" anchor="start" />
      <L x={330} y={78} tx={380} ty={40} text="Macrófago" anchor="end" />
      <L x={398} y={130} tx={404} ty={270} text="Barrera 0,2–0,6 µm" anchor="end" />
      <text x="10" y="292" className="note">Capas: surfactante/líquido · neumocito I · membranas basales fusionadas · endotelio.</text>
    </>
  );
}

// ---------------------------------------------------------------------------
const PR = 'M60,58 C30,120 24,220 34,282 L70,288 C100,252 140,248 172,268 L172,68 C150,38 90,34 60,58 Z';
const LR = 'M72,72 C48,126 44,210 54,262 C92,238 130,236 162,252 L162,84 C146,60 98,56 72,72 Z';
const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${420 - Number(x)},${y}`);

function Pleura() {
  return (
    <>
      <path d="M40,30 C10,110 6,240 24,300 M380,30 C410,110 414,240 396,300" stroke={C.stroke} strokeWidth={10} fill="none" opacity={0.4} />
      <text x="8" y="20" className="note">pared torácica</text>
      <R id="cavidad-pleural"><path d={PR} fill={C.cav} /><path d={mirror(PR)} fill={C.cav} /></R>
      <R id="pulmon-derecho"><path d={LR} fill={C.lsd} opacity={0.85} /></R>
      <R id="pulmon-izquierdo"><path d={mirror(LR)} fill={C.lsi} opacity={0.85} /></R>
      <R id="pleura-visceral"><path d={LR} fill="none" stroke={C.pleuraV} strokeWidth={3} /><path d={mirror(LR)} fill="none" stroke={C.pleuraV} strokeWidth={3} /></R>
      <R id="pleura-parietal"><path d={PR} fill="none" stroke={C.pleuraP} strokeWidth={3.5} /><path d={mirror(PR)} fill="none" stroke={C.pleuraP} strokeWidth={3.5} /></R>
      <R id="receso-costodiafragmatico"><path d="M34,282 L70,288 L54,262 C46,268 38,274 34,282 Z" fill="rgba(59,130,196,0.45)" /><path d={mirror('M34,282 L70,288 L54,262 C46,268 38,274 34,282 Z')} fill="rgba(59,130,196,0.45)" /></R>
      <rect x="174" y="60" width="72" height="206" rx="10" className="ref" />
      <text x="210" y="160" textAnchor="middle" className="note">mediastino</text>
      <R id="diafragma"><path d="M28,290 C70,290 100,254 172,272 L248,272 C320,254 350,290 392,290 L392,306 C350,306 320,270 248,288 L172,288 C100,270 70,306 28,306 Z" fill={C.muscle} /></R>
      <L x={30} y={180} tx={14} ty={60} text="Pleura parietal" anchor="start" />
      <L x={110} y={237} tx={104} ty={316} text="Pleura visceral" anchor="middle" />
      <L x={64} y={120} tx={14} ty={84} text="Cavidad pleural" anchor="start" />
      <L x={48} y={278} tx={14} ty={250} text="Receso costodiafragmático" anchor="start" />
      <L x={330} y={282} tx={406} ty={316} text="Diafragma" anchor="end" />
      <text x="410" y="20" textAnchor="end" className="note">Corte coronal esquemático (cavidad exagerada)</text>
    </>
  );
}

// ---------------------------------------------------------------------------
function Circulaciones() {
  const box = (x: number, y: number, w: number, t: string) => (<g><rect x={x} y={y} width={w} height={30} rx={8} className="ref" fill="none" /><text x={x + w / 2} y={y + 19} textAnchor="middle" className="note">{t}</text></g>);
  return (
    <>
      <text x="10" y="18" className="note">Circulación pulmonar (funcional, baja presión)</text>
      {box(10, 30, 92, 'Ventrículo derecho')}
      <R id="tronco-pulmonar"><path d="M102,45 L150,45" stroke={C.art} strokeWidth={12} strokeLinecap="round" /></R>
      <R id="arteria-pulmonar-d"><path d="M150,45 L196,28" stroke={C.art} strokeWidth={8} strokeLinecap="round" /></R>
      <R id="arteria-pulmonar-i"><path d="M150,45 L196,64" stroke={C.art} strokeWidth={8} strokeLinecap="round" /></R>
      {box(200, 30, 110, 'Capilares alveolares')}
      <R id="venas-pulmonares-d"><path d="M310,38 L352,30" stroke={C.vein} strokeWidth={7} strokeLinecap="round" /></R>
      <R id="venas-pulmonares-i"><path d="M310,54 L352,62" stroke={C.vein} strokeWidth={7} strokeLinecap="round" /></R>
      {box(352, 30, 62, 'Aurícula I')}
      <text x="10" y="138" className="note">Circulación bronquial (nutricia, sistémica)</text>
      {box(10, 150, 70, 'Aorta')}
      <R id="arterias-bronquiales"><path d="M80,165 L150,165" stroke={C.bronchial} strokeWidth={6} strokeLinecap="round" /></R>
      {box(150, 150, 110, 'Pared bronquial')}
      <R id="venas-bronquiales"><path d="M260,165 L320,165" stroke="#8e5bb0" strokeWidth={6} strokeLinecap="round" /></R>
      {box(320, 150, 94, 'Sistema ácigos')}
      <path d="M205,150 C220,110 300,110 330,70" stroke="#8e5bb0" strokeWidth={2} strokeDasharray="5 4" fill="none" />
      <text x="230" y="104" className="note">drenaje bronquial distal → venas pulmonares</text>
      <text x="230" y="116" className="note">(cortocircuito fisiológico)</text>
      <L x={126} y={45} tx={126} ty={96} text="Tronco pulmonar" anchor="middle" />
      <L x={115} y={165} tx={115} ty={214} text="Arterias bronquiales" anchor="middle" />
      <L x={290} y={165} tx={290} ty={214} text="Venas bronquiales" anchor="middle" />
      <text x="10" y="252" className="note">Pulmonar: todo el gasto cardíaco, presión media ≈ 15 mmHg. Bronquial: ≈ 1–2 % del gasto, presión sistémica.</text>
    </>
  );
}

// ---------------------------------------------------------------------------
/** Tórax esquemático. phase ∈ [0, 1]: 0 = final de espiración (CRF), 1 = final de inspiración. */
export function ThoraxDiagram({ phase = 0, collapse = null }: { phase?: number; collapse?: 'derecho' | null }) {
  const ribs = Array.from({ length: 7 }, (_, i) => 92 + i * 30);
  const lift = phase * 7; // grados de elevación costal
  const dome = 252 + phase * 24;
  const lungGrow = phase;
  return (
    <>
      <R id="musculos-accesorios">
        <path d="M164,20 L136,84 M196,20 L224,84" stroke={C.muscle} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
        <path d="M150,24 L120,82 M210,24 L240,82" stroke="#b05544" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      </R>
      <rect x="170" y="10" width="20" height="60" rx="6" className="ref" />
      {collapse === 'derecho' && <path d="M60,96 C40,150 40,240 64,276 L170,276 L170,96 Z" fill="rgba(59,130,196,0.12)" stroke={C.pleuraP} strokeDasharray="5 3" />}
      <R id="pulmon-derecho">{collapse === 'derecho'
        ? <ellipse cx={150} cy={170} rx={22} ry={42} fill={C.lsd} opacity={0.9} />
        : <ellipse cx={124 - lungGrow * 2} cy={176 + lungGrow * 6} rx={56 + lungGrow * 5} ry={86 + lungGrow * 10} fill={C.lsd} opacity={0.8} />}</R>
      <R id="pulmon-izquierdo"><ellipse cx={236 + lungGrow * 2} cy={180 + lungGrow * 6} rx={52 + lungGrow * 5} ry={84 + lungGrow * 10} fill={C.lsi} opacity={0.8} /></R>
      <R id="intercostales-externos">
        {ribs.map((y, i) => (
          <g key={y}>
            <path transform={`rotate(${-lift} 180 ${y})`} d={`M180,${y} C130,${y - 22} 70,${y - 2} 56,${y + 30}`} stroke="#d9cdb0" strokeWidth={6} fill="none" strokeLinecap="round" />
            <path transform={`rotate(${lift} 180 ${y})`} d={`M180,${y} C230,${y - 22} 290,${y - 2} 304,${y + 30}`} stroke="#d9cdb0" strokeWidth={6} fill="none" strokeLinecap="round" />
            {i < ribs.length - 1 && [0, 1, 2].map((k) => (
              <g key={k}>
                <path transform={`rotate(${-lift} 180 ${y})`} d={`M${90 + k * 26},${y + 6 + k * 2} l10,14`} stroke={C.muscle} strokeWidth={2} />
                <path transform={`rotate(${lift} 180 ${y})`} d={`M${270 - k * 26},${y + 6 + k * 2} l-10,14`} stroke={C.muscle} strokeWidth={2} />
              </g>
            ))}
          </g>
        ))}
      </R>
      <rect x="172" y="80" width="16" height="200" rx="5" fill="#e9e2cf" stroke={C.stroke} />
      <R id="diafragma"><path d={`M40,${dome + 44} C80,${dome - 30} 160,${dome - 30} 180,${dome + 6} C200,${dome - 26} 280,${dome - 26} 320,${dome + 44}`} stroke={C.muscle} strokeWidth={9} fill="none" strokeLinecap="round" /></R>
      <R id="nervio-frenico"><path d={`M160,22 C150,90 150,200 136,${dome - 18}`} stroke={C.nerve} strokeWidth={2.5} fill="none" /><path d={`M200,22 C210,90 214,200 226,${dome - 16}`} stroke={C.nerve} strokeWidth={2.5} fill="none" /></R>
      <R id="musculos-espiratorios"><rect x="70" y={dome + 54} width="220" height={34} rx="10" fill={C.muscle} opacity={0.35} /></R>
      <L x={140} y={50} tx={20} ty={30} text="Escalenos / ECM" anchor="start" />
      <L x={80} y={140} tx={10} ty={120} text="Intercostales" anchor="start" />
      <L x={250} y={dome - 4} tx={350} ty={dome - 40} text="Diafragma" anchor="end" />
      <L x={150} y={160} tx={20} ty={200} text="N. frénico" anchor="start" />
      <L x={250} y={dome + 70} tx={350} ty={dome + 100} text="Abdominales (espiración forzada)" anchor="end" />
    </>
  );
}

function Control() {
  return (
    <>
      <R id="centros-respiratorios">
        <rect x="120" y="30" width="130" height="64" rx="28" fill="#d6dcf5" stroke={C.stroke} />
        <rect x="134" y="98" width="102" height="96" rx="22" fill="#c7cff0" stroke={C.stroke} />
        <circle cx="200" cy="122" r="7" fill="#5d6bb0" /><circle cx="168" cy="140" r="7" fill="#5d6bb0" /><circle cx="168" cy="166" r="6" fill="#33408a" />
      </R>
      <rect x="160" y="196" width="50" height="70" rx="12" className="ref" />
      <text x="185" y="236" textAnchor="middle" className="note">C3–C5</text>
      <R id="quimiorreceptores">
        <circle cx="136" cy="150" r="5" fill="#d8473b" /><circle cx="136" cy="172" r="5" fill="#d8473b" />
        <circle cx="340" cy="140" r="9" fill="#d8473b" /><circle cx="340" cy="210" r="9" fill="#d8473b" />
      </R>
      <path d="M331,140 C290,130 260,128 236,126" stroke="#8a6d00" strokeWidth={2} fill="none" />
      <text x="290" y="124" className="note">IX</text>
      <R id="nervio-vago"><path d="M331,210 C290,206 254,170 236,150" stroke="#8a6d00" strokeWidth={3} fill="none" strokeDasharray="6 3" /><path d="M300,270 C280,230 260,180 236,160" stroke="#8a6d00" strokeWidth={3} fill="none" strokeDasharray="6 3" /></R>
      <ellipse cx="320" cy="282" rx="40" ry="22" fill={C.lsi} opacity={0.6} />
      <text x="320" y="286" textAnchor="middle" className="note">pulmones</text>
      <R id="nervio-frenico"><path d="M185,266 L130,290" stroke={C.nerve} strokeWidth={3} /></R>
      <R id="diafragma"><path d="M20,310 C60,276 110,276 140,300" stroke={C.muscle} strokeWidth={8} fill="none" strokeLinecap="round" /></R>
      <L x={185} y={50} tx={270} ty={36} text="Protuberancia: grupo pontino" anchor="start" />
      <L x={200} y={122} tx={270} ty={86} text="Grupo respiratorio dorsal" anchor="start" />
      <L x={168} y={140} tx={20} ty={100} text="Grupo ventral" anchor="start" />
      <L x={168} y={166} tx={20} ty={128} text="Pre-Bötzinger" anchor="start" />
      <L x={136} y={172} tx={20} ty={190} text="Quimiorreceptores centrales" anchor="start" />
      <L x={340} y={140} tx={404} ty={170} text="Cuerpo carotídeo" anchor="end" />
      <L x={340} y={210} tx={404} ty={236} text="Cuerpos aórticos" anchor="end" />
      <L x={160} y={278} tx={210} ty={306} text="N. frénico" anchor="start" />
    </>
  );
}

export const DIAGRAMS: DiagramDef[] = [
  { id: 'atlas-anterior', titulo: 'Pulmones: vista anterior', descripcion: 'Lóbulos, cisuras, tráquea, bronquios principales y lobares, diafragma.', viewBox: '0 0 400 420', render: AtlasAnterior,
    regiones: ['lobulo-superior-derecho', 'lobulo-medio', 'lobulo-inferior-derecho', 'lobulo-superior-izquierdo', 'lobulo-inferior-izquierdo', 'cisura-horizontal', 'cisura-oblicua-d', 'cisura-oblicua-i', 'traquea', 'carina', 'bronq-principal-d', 'bronq-principal-i', 'bronq-lobar-sup-d', 'bronquio-intermedio', 'bronq-lobar-medio', 'bronq-lobar-inf-d', 'bronq-lobar-sup-i', 'bronq-lingular', 'bronq-lobar-inf-i', 'diafragma'],
    nota: 'Esquema didáctico; proporciones aproximadas. La cisura oblicua se ve en la vista anterior solo en su porción lateral e inferior.' },
  { id: 'vias-superiores', titulo: 'Vías respiratorias superiores (sagital)', descripcion: 'Nariz, cavidad nasal, cornetes, senos, faringe, laringe y tráquea.', viewBox: '0 0 400 430', render: ViasSuperiores,
    regiones: ['nariz', 'cavidad-nasal', 'cornetes-nasales', 'senos-paranasales', 'faringe', 'epiglotis', 'laringe', 'pliegues-vocales', 'traquea'] },
  { id: 'laringe', titulo: 'Laringe', descripcion: 'Cartílagos laríngeos y glotis.', viewBox: '0 0 400 340', render: Laringe,
    regiones: ['epiglotis', 'cartilago-tiroides', 'cartilago-cricoides', 'traquea', 'pliegues-vocales', 'cartilagos-aritenoides'] },
  { id: 'arbol-bronquial', titulo: 'Árbol bronquial', descripcion: 'Tráquea → bronquios principales → lobares → segmentarios (generado desde los datos).', viewBox: '0 0 440 330', render: ArbolBronquial,
    regiones: FICHAS.filter((f) => f.categoria === 'bronquio' && f.id !== 'carina').map((f) => f.id) },
  { id: 'segmentos', titulo: 'Segmentos broncopulmonares', descripcion: 'Mapa topológico de los segmentos por lóbulo.', viewBox: '0 0 420 330', render: Segmentos,
    regiones: [...SEG_LAYOUT.map((g) => g.lobe), ...SEG_LAYOUT.flatMap((g) => g.rows.map((r) => r.id))],
    nota: 'Mapa topológico: no representa la forma ni el tamaño real de los segmentos.' },
  { id: 'hilio', titulo: 'Hilios pulmonares', descripcion: 'Disposición de bronquio, arteria y venas; frénico y vago.', viewBox: '0 0 420 300', render: Hilio,
    regiones: ['pulmon-derecho', 'pulmon-izquierdo', 'hilio-pulmonar', 'bronq-lobar-sup-d', 'bronquio-intermedio', 'arteria-pulmonar-d', 'venas-pulmonares-d', 'ganglios-broncopulmonares', 'arterias-bronquiales', 'ligamento-pulmonar', 'arteria-pulmonar-i', 'bronq-principal-i', 'venas-pulmonares-i', 'nervio-frenico', 'nervio-vago'],
    nota: 'Disposición habitual simplificada; existen variaciones frecuentes en el número y la posición de las venas.' },
  { id: 'pleura', titulo: 'Pleuras y recesos', descripcion: 'Pleura parietal y visceral, cavidad pleural, recesos, diafragma.', viewBox: '0 0 420 320', render: Pleura,
    regiones: ['cavidad-pleural', 'pulmon-derecho', 'pulmon-izquierdo', 'pleura-visceral', 'pleura-parietal', 'receso-costodiafragmatico', 'diafragma'] },
  { id: 'mecanica', titulo: 'Músculos de la respiración', descripcion: 'Diafragma, intercostales, accesorios y espiratorios.', viewBox: '0 0 360 380', render: () => <ThoraxDiagram phase={0.4} />,
    regiones: ['musculos-accesorios', 'pulmon-derecho', 'pulmon-izquierdo', 'intercostales-externos', 'diafragma', 'nervio-frenico', 'musculos-espiratorios'] },
  { id: 'acino', titulo: 'Acino pulmonar', descripcion: 'Bronquiolo terminal, bronquiolos respiratorios, conductos y alvéolos.', viewBox: '0 0 420 300', render: Acino,
    regiones: ['acino-pulmonar', 'bronquiolos', 'bronquiolo-terminal', 'bronquiolo-respiratorio', 'conductos-alveolares', 'alveolo'] },
  { id: 'barrera', titulo: 'Barrera alveolocapilar', descripcion: 'Neumocitos, surfactante, macrófago, capilar.', viewBox: '0 0 420 300', render: Barrera,
    regiones: ['alveolo', 'macrofago-alveolar', 'surfactante', 'neumocito-1', 'neumocito-2', 'barrera-alveolocapilar'],
    nota: 'Ilustración esquemática propia; espesores exagerados. Para histología real consulte un atlas externo.' },
  { id: 'circulaciones', titulo: 'Circulación pulmonar y bronquial', descripcion: 'Dos circulaciones con funciones y presiones distintas.', viewBox: '0 0 420 260', render: Circulaciones,
    regiones: ['tronco-pulmonar', 'arteria-pulmonar-d', 'arteria-pulmonar-i', 'venas-pulmonares-d', 'venas-pulmonares-i', 'arterias-bronquiales', 'venas-bronquiales'] },
  { id: 'control', titulo: 'Control de la respiración', descripcion: 'Centros del tronco encefálico, quimiorreceptores y vías eferentes.', viewBox: '0 0 420 320', render: Control,
    regiones: ['centros-respiratorios', 'quimiorreceptores', 'nervio-vago', 'nervio-frenico', 'diafragma'] },
];

export const DIAGRAM_BY_ID = new Map(DIAGRAMS.map((d) => [d.id, d]));
