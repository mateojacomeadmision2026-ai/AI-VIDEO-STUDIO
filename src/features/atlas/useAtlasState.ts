import { useMemo, useState } from 'react';
import type { EventCategory, RegionId } from '@/domain/model/types';
import { autoContextSpan } from '@/domain/time/dates';
import { useTime } from '@/store/time';
import { buildAtlasData, DEFAULT_LAYERS, type LayerToggles } from './layers';

export type SpanMode = 'auto' | 10 | 50 | 100 | 500;

/** Estado compartido por Atlas 2D y Globo 3D (misma base de datos y mismos filtros). */
export function useAtlasState() {
  const year = useTime((s) => s.year);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [regions, setRegions] = useState<RegionId[]>([]);
  const [layers, setLayers] = useState<LayerToggles>(DEFAULT_LAYERS);
  const [spanMode, setSpanMode] = useState<SpanMode>('auto');
  const span = spanMode === 'auto' ? autoContextSpan(year) : spanMode;
  const data = useMemo(() => buildAtlasData({ year, span, categories, regions, layers }), [year, span, categories, regions, layers]);
  return { year, span, spanMode, setSpanMode, categories, setCategories, regions, setRegions, layers, setLayers, data };
}

export type AtlasState = ReturnType<typeof useAtlasState>;
