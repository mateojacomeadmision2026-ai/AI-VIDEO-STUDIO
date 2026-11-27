import { useCallback, useEffect, useState } from 'react';
import { getAll, subscribe, type StoreName } from '../lib/db';

/** Lista reactiva de un almacén de IndexedDB. */
export function useStore<T>(store: StoreName): { items: T[]; loaded: boolean; reload: () => void } {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);
  const load = useCallback(() => {
    getAll(store).then((v) => {
      setItems(v as T[]);
      setLoaded(true);
    });
  }, [store]);
  useEffect(() => {
    load();
    return subscribe((s) => {
      if (s === store) load();
    });
  }, [store, load]);
  return { items, loaded, reload: load };
}
