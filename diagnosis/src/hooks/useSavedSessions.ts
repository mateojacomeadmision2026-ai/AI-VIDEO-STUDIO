import { useEffect, useState } from 'react';
import { storage, type SavedSession } from '@/storage/db';

export function useSavedSessions(): SavedSession[] {
  const [list, setList] = useState<SavedSession[]>([]);
  useEffect(() => {
    let alive = true;
    storage.allSessions().then((s) => alive && setList(s.sort((a, b) => b.updatedAt - a.updatedAt))).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  return list;
}
