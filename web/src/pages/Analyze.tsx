import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WORKLOAD_LIMITS, validateWorkloadDraft, type ExtractedRow } from '@tokenwise/shared';
import DescribeBox from '../components/workload/DescribeBox';
import WorkloadCard from '../components/workload/WorkloadCard';
import { useWorkloads } from '../lib/useWorkloads';

export default function Analyze() {
  const navigate = useNavigate();
  const { drafts, inferred, update, add, addExtracted, remove, reset } = useWorkloads();
  const [showErrors, setShowErrors] = useState(false);
  const [failed, setFailed] = useState(false);

  function handleContinue() {
    setShowErrors(true);
    const results = drafts.map(validateWorkloadDraft);
    const workloads = results.flatMap((r) => (r.ok ? [r.workload] : []));
    if (workloads.length === drafts.length) {
      navigate('/results', { state: { workloads } });
      return;
    }
    setFailed(true);
    document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  function handleRows(rows: ExtractedRow[]) {
    setShowErrors(false);
    setFailed(false);
    addExtracted(rows);
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Describe your AI workload</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">
        Add one row for each way you use an LLM API. Your entries are saved in this browser as you type.
      </p>

      <DescribeBox onRows={handleRows} />

      <div className="mt-10 space-y-6">
        {drafts.map((draft, i) => (
          <WorkloadCard
            key={draft.id}
            index={i}
            draft={draft}
            inferred={inferred[draft.id]}
            showErrors={showErrors}
            canRemove={drafts.length > 1}
            onChange={(patch) => {
              setFailed(false);
              update(draft.id, patch);
            }}
            onRemove={() => remove(draft.id)}
          />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={add}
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
          Confirm my workloads
        </button>
        <button
          type="button"
          onClick={() => {
            setShowErrors(false);
            setFailed(false);
            reset();
          }}
          className="rounded-xl px-4 py-3 text-sm font-semibold text-ink-soft hover:text-red-700"
        >
          Clear all
        </button>
      </div>

      {failed ? (
        <p role="alert" className="mt-8 rounded-2xl bg-red-50 px-5 py-4 text-red-900">
          Some fields need attention. Fix the messages shown in red.
        </p>
      ) : null}
    </div>
  );
}