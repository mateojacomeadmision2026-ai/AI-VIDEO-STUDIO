import { DiagramProvider } from '../atlas/DiagramKit';
import type { DiagramDef } from '../atlas/DiagramKit';

export function DiagramView({ def, selected, onSelect, highlight, showLabels = true, ariaLabel, interactive = true }: {
  def: DiagramDef; selected?: string | null; onSelect?: (id: string) => void; highlight?: string[] | null; showLabels?: boolean; ariaLabel?: string; interactive?: boolean;
}) {
  return (
    <DiagramProvider value={{ selected, onSelect, highlight, showLabels, interactive }}>
      <svg className="diagram" viewBox={def.viewBox} role={interactive ? 'group' : 'img'} aria-label={ariaLabel ?? def.titulo} data-diagram={def.id}>
        {def.render()}
      </svg>
    </DiagramProvider>
  );
}
