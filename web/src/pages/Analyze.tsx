import { useState } from 'react';
import { WORKLOAD_LIMITS, validateWorkloadDraft, type Workload } from '@tokenwise/shared';
import WorkloadCard from '../components/workload/WorkloadCard';
import { useWorkloads } from '../lib/useWorkloads';

export default function Analyze() {
  const { drafts, update, add, remove, reset } = useWorkloads();
  const [showErrors, setShowErrors] = useState(false);
  const [confirmed, setConfirmed] = useState<Workload[] | null>(null);

  function handleContinue() {
    setShowErrors(true);
    const results = drafts.map(validateWorkloadDraft);
    if (results.every((r) => r.ok)) {
      setConfirmed(results.flatMap((r) => (r.ok ? [r.workload] : [])));
    } else {
      setConfirmed(null);
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }

  function handleChange(id: string, patch: Parameters<typeof update>[1]) {
    setConfirmed(null);
    update(id, patch);
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Describe your AI workload</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">
        Add one row for each way you use an LLM API. Your entries stay in this browser and are saved as you type.
      </p>

      <div className="mt-10 space-y-6">
        {drafts.map((draft, i) => (
          <WorkloadCard
            key={draft.id}
            index={i}
            draft={draft}
            showErrors={showErrors}
            canRemove={drafts.length > 1}
            onChange={(patch) => handleChange(draft.id, patch)}
            onRemove={() => {
              setConfirmed(null);
              remove(draft.id);
            }}
          />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setConfirmed(null);
            add();
          }}
          disabled={drafts.length >= WORKLOAD_LIMITS.maxWorkloads}
          className="rounded-xl border border-mist bg-white px-5 py-3 font-semibold hover:border-brand-blue/40 disabled:opacity-50"
        >
          Add another workload
        </button>
        <button
          type="button"
          onClick={handleContinue}
          className="rounded-xl bg-linear-to-r from-brand-blue to-brand-violet px-6 py-3 font-semibold text-white shadow-[0_10px_24px_-10px_rgba(80,70,255,0.7)]"
        >
          Check my workloads
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirmed(null);
            setShowErrors(false);
            reset();
          }}
          className="rounded-xl px-4 py-3 text-sm font-semibold text-ink-soft hover:text-red-700"
        >
          Clear all
        </button>
      </div>

      {confirmed ? (
        <p role="status" className="mt-8 rounded-2xl bg-emerald-50 px-5 py-4 text-emerald-900">
          {confirmed.length === 1 ? 'Your workload is' : `All ${confirmed.length} workloads are`} valid. Cost analysis
          is the next stage and is not built yet, so nothing is calculated.
        </p>
      ) : null}
      {showErrors && !confirmed ? (
        <p role="alert" className="mt-8 rounded-2xl bg-red-50 px-5 py-4 text-red-900">
          Some fields need attention. Fix the messages shown in red.
        </p>
      ) : null}
    </div>
  );
}