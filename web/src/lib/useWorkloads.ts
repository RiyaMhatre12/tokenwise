import { useCallback, useEffect, useState } from 'react';
import {
  WORKLOAD_LIMITS,
  createEmptyDraft,
  workloadDraftListSchema,
  type WorkloadDraft,
} from '@tokenwise/shared';

const STORAGE_KEY = 'tokenwise.workloads.v1';

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Reads saved rows. Anything missing, corrupt or from an older shape is ignored. */
function load(): WorkloadDraft[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createEmptyDraft(newId())];
    const parsed = workloadDraftListSchema.safeParse(JSON.parse(raw));
    if (parsed.success && parsed.data.length > 0) return parsed.data;
  } catch {
    // Storage can be blocked or hold invalid JSON. Fall through to a fresh row.
  }
  return [createEmptyDraft(newId())];
}

export function useWorkloads() {
  const [drafts, setDrafts] = useState<WorkloadDraft[]>(load);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Saving is a convenience. The form still works if storage is unavailable.
    }
  }, [drafts]);

  const update = useCallback((id: string, patch: Partial<WorkloadDraft>) => {
    setDrafts((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }, []);

  const add = useCallback(() => {
    setDrafts((list) =>
      list.length >= WORKLOAD_LIMITS.maxWorkloads ? list : [...list, createEmptyDraft(newId())],
    );
  }, []);

  const remove = useCallback((id: string) => {
    setDrafts((list) => list.filter((d) => d.id !== id));
  }, []);

  const reset = useCallback(() => setDrafts([createEmptyDraft(newId())]), []);

  return { drafts, update, add, remove, reset };
}
