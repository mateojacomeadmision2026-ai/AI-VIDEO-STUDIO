import { usePrefs } from '@/store/prefs';
import { Button, Chip, PageHeader } from '@/components/ui/primitives';

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-md"><div className="font-medium text-ink">{title}</div><p className="text-sm text-muted">{desc}</p></div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (b: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 rounded-full transition ${checked ? 'bg-accent' : 'bg-surface-2 ring-1 ring-line'}`}>
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'left-7' : 'left-1'}`} />
    </button>
  );
}

export default function SettingsPage() {
  const p = usePrefs();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Preferencias" title="Ajustes" subtitle="Se guardan solo en este dispositivo." />
      <div className="card px-6">
        <Row title="Tema" desc="Claro, oscuro o según el sistema.">
          {(['system', 'light', 'dark'] as const).map((t) => <Chip key={t} active={p.theme === t} onClick={() => p.setTheme(t)}>{t === 'system' ? 'Sistema' : t === 'light' ? 'Claro' : 'Oscuro'}</Chip>)}
        </Row>
        <Row title="Tamaño del texto" desc={`Escala actual: ${Math.round(p.fontScale * 100)} %`}>
          <Button size="sm" onClick={() => p.setFontScale(Math.round((p.fontScale - 0.05) * 100) / 100)} aria-label="Reducir texto">A−</Button>
          <Button size="sm" onClick={() => p.setFontScale(1)}>100 %</Button>
          <Button size="sm" onClick={() => p.setFontScale(Math.round((p.fontScale + 0.05) * 100) / 100)} aria-label="Aumentar texto">A+</Button>
        </Row>
        <Row title="Reducir movimiento" desc="Desactiva animaciones y la rotación automática del globo. También se respeta la preferencia del sistema.">
          <Toggle checked={p.reducedMotion} onChange={p.setReducedMotion} label="Reducir movimiento" />
        </Row>
        <Row title="Alto contraste" desc="Aumenta el contraste de textos y bordes.">
          <Toggle checked={p.highContrast} onChange={p.setHighContrast} label="Alto contraste" />
        </Row>
        <Row title="Calidad del globo 3D" desc="«Ahorro» reduce resolución y geometría en dispositivos modestos.">
          {(['auto', 'alta', 'baja'] as const).map((q) => <Chip key={q} active={p.globeQuality === q} onClick={() => p.setGlobeQuality(q)}>{q === 'auto' ? 'Automática' : q === 'alta' ? 'Alta' : 'Ahorro'}</Chip>)}
        </Row>
        <Row title="Restablecer" desc="Vuelve a los valores predeterminados.">
          <Button size="sm" variant="ghost" onClick={p.reset}>Restablecer ajustes</Button>
        </Row>
      </div>
      <p className="mt-6 text-center text-xs text-faint">TimeAtlas funciona sin cuentas, sin anuncios y sin enviar datos a servidores.</p>
    </div>
  );
}
