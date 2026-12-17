import { useCallback, useEffect, useState } from 'react';
import {
  WORKLOAD_LIMITS,
  createEmptyDraft,
  workloadDraftListSchema,
  type ExtractedRow,
  type WorkloadDraft,
  type WorkloadField,
} from '@tokenwise/shared';

const STORAGE_KEY = 'tokenwise.workloads.v1';
const INFERRED_KEY = 'tokenwise.inferred.v1';

type InferredMap = Record<string, WorkloadField[]>;

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function read(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Saving is a convenience. The form still works without it.
  }
}

function loadDrafts(): WorkloadDraft[] {
  const parsed = workloadDraftListSchema.safeParse(read(STORAGE_KEY));
  return parsed.success && parsed.data.length > 0 ? parsed.data : [createEmptyDraft(newId())];
}

function loadInferred(): InferredMap {
  const saved = read(INFERRED_KEY);
  if (!saved || typeof saved !== 'object') return {};
  return Object.fromEntries(Object.entries(saved).filter(([, v]) => Array.isArray(v))) as InferredMap;
}

function isBlank(draft: WorkloadDraft): boolean {
  return JSON.stringify(draft) === JSON.stringify(createEmptyDraft(draft.id));
}

export function useWorkloads() {
  const [drafts, setDrafts] = useState<WorkloadDraft[]>(loadDrafts);
  const [inferred, setInferred] = useState<InferredMap>(loadInferred);

  useEffect(() => write(STORAGE_KEY, drafts), [drafts]);
  useEffect(() => write(INFERRED_KEY, inferred), [inferred]);

  const update = useCallback((id: string, patch: Partial<WorkloadDraft>) => {
    setDrafts((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    setInferred((map) => ({ ...map, [id]: (map[id] ?? []).filter((field) => !(field in patch)) }));
  }, []);

  const add = useCallback(() => {
    setDrafts((list) =>
      list.length >= WORKLOAD_LIMITS.maxWorkloads ? list : [...list, createEmptyDraft(newId())],
    );
  }, []);

  const addExtracted = useCallback((rows: ExtractedRow[]) => {
    const added = rows.map((row) => ({ id: newId(), ...row }));
    setDrafts((list) =>
      [...list.filter((d) => !isBlank(d)), ...added.map((r) => ({ ...r.draft, id: r.id }))].slice(
        0,
        WORKLOAD_LIMITS.maxWorkloads,
      ),
    );
    setInferred((map) => ({ ...map, ...Object.fromEntries(added.map((r) => [r.id, r.inferred])) }));
  }, []);

  const remove = useCallback((id: string) => {
    setDrafts((list) => list.filter((d) => d.id !== id));
  }, []);

  const reset = useCallback(() => {
    setDrafts([createEmptyDraft(newId())]);
    setInferred({});
  }, []);

  return { drafts, inferred, update, add, addExtracted, remove, reset };
}