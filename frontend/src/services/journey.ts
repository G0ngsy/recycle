import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';
import { useLocation } from 'react-router-dom';

// Photos and drafts stay in memory for this tab only, never in persistent storage.
const entries = new Map<string, Map<string, unknown>>();
export function readDraft<T>(entry: string, field: string, fallback: T): T {
  return entries.get(entry)?.has(field) ? entries.get(entry)!.get(field) as T : fallback;
}
export function writeDraft<T>(entry: string, field: string, value: T): void {
  if (!entries.has(entry)) entries.set(entry, new Map());
  entries.get(entry)!.set(field, value);
  if (entries.size > 24) entries.delete(entries.keys().next().value!);
}
export function useRouteDraft<T>(field: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const { key } = useLocation();
  const [value, setValue] = useState<T>(() => readDraft(key, field, typeof initial === 'function' ? (initial as () => T)() : initial));
  const update: Dispatch<SetStateAction<T>> = useCallback(next => setValue(previous => {
    const updated = typeof next === 'function' ? (next as (value: T) => T)(previous) : next;
    writeDraft(key, field, updated);
    return updated;
  }), [key, field]);
  return [value, update];
}
