import {
  CATALOG,
  PROVIDERS,
  getProvider,
  validateWorkloadDraft,
  type WorkloadDraft,
  type WorkloadErrors,
} from '@tokenwise/shared';
import { SelectField, TextField } from '../ui/Field';
import { QUALITY_OPTIONS, TASK_OPTIONS } from './options';

interface WorkloadCardProps {
  index: number;
  draft: WorkloadDraft;
  /** Errors are only shown after the person tries to continue, so a fresh row is not covered in red. */
  showErrors: boolean;
  canRemove: boolean;
  onChange: (patch: Partial<WorkloadDraft>) => void;
  onRemove: () => void;
}

const sizeLabel = { flagship: 'flagship', mid: 'mid-tier', small: 'smallest' } as const;

export default function WorkloadCard({ index, draft, showErrors, canRemove, onChange, onRemove }: WorkloadCardProps) {
  const id = `w${index}`;
  const result = validateWorkloadDraft(draft);
  const errors: WorkloadErrors = showErrors && !result.ok ? result.errors : {};
  const warnings = result.ok ? result.warnings : [];

  const provider = getProvider(draft.provider as never);
  const providerPending = provider?.catalogStatus === 'pending';
  const models = CATALOG.filter((m) => m.provider === draft.provider);

  return (
    <fieldset className="rounded-3xl border border-mist bg-white p-5 shadow-[0_18px_50px_-30px_rgba(47,91,255,0.35)] sm:p-7">
      <legend className="sr-only">Workload {index + 1}</legend>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">Workload {index + 1}</h2>
        {canRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-ink-soft hover:bg-paper hover:text-red-700"
            aria-label={`Remove workload ${index + 1}`}
          >
            Remove
          </button>
        ) : null}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <SelectField
          id={`${id}-provider`}
          label="Current provider"
          placeholder="Choose a provider"
          value={draft.provider}
          error={errors.provider}
          onChange={(e) => onChange({ provider: e.target.value, modelId: '' })}
          options={PROVIDERS.map((p) => ({
            value: p.id,
            label: p.catalogStatus === 'pending' ? `${p.label} (prices not verified)` : p.label,
          }))}
        />
        <SelectField
          id={`${id}-model`}
          label="Current model"
          placeholder={draft.provider ? 'Choose a model' : 'Choose a provider first'}
          value={draft.modelId}
          error={errors.modelId}
          disabled={!draft.provider || providerPending}
          onChange={(e) => onChange({ modelId: e.target.value })}
          options={models.map((m) => ({
            value: m.id,
            label: `${m.name} (${sizeLabel[m.sizeClass]}${m.legacy ? ', older' : ''})`,
          }))}
        />
      </div>

      {providerPending && provider ? (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          {provider.note}
        </p>
      ) : null}

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <TextField
          id={`${id}-requests`}
          label="Requests per month"
          inputMode="numeric"
          autoComplete="off"
          placeholder="40,000"
          value={draft.requestsPerMonth}
          error={errors.requestsPerMonth}
          onChange={(e) => onChange({ requestsPerMonth: e.target.value })}
        />
        <TextField
          id={`${id}-input`}
          label="Average input tokens"
          hint="Per request"
          inputMode="numeric"
          autoComplete="off"
          placeholder="2,000"
          value={draft.inputTokens}
          error={errors.inputTokens}
          onChange={(e) => onChange({ inputTokens: e.target.value })}
        />
        <TextField
          id={`${id}-output`}
          label="Average output tokens"
          hint="Per request"
          inputMode="numeric"
          autoComplete="off"
          placeholder="500"
          value={draft.outputTokens}
          error={errors.outputTokens}
          onChange={(e) => onChange({ outputTokens: e.target.value })}
        />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <SelectField
          id={`${id}-task`}
          label="Task type"
          placeholder="Choose a task type"
          value={draft.taskType}
          error={errors.taskType}
          onChange={(e) => onChange({ taskType: e.target.value })}
          options={TASK_OPTIONS}
        />
        <SelectField
          id={`${id}-quality`}
          label="Quality requirement"
          placeholder="Choose a requirement"
          value={draft.quality}
          error={errors.quality}
          onChange={(e) => onChange({ quality: e.target.value })}
          options={QUALITY_OPTIONS}
        />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${id}-prefix`}
          label="Repeated input prefix (%)"
          hint="Share of each prompt that is identical across requests, such as a system prompt. Leave 0 if unsure."
          inputMode="decimal"
          autoComplete="off"
          value={draft.repeatedPrefixPct}
          error={errors.repeatedPrefixPct}
          onChange={(e) => onChange({ repeatedPrefixPct: e.target.value })}
        />
        <TextField
          id={`${id}-defer`}
          label="Requests that can wait up to 24 hours (%)"
          hint="Eligible for batch pricing. Leave 0 if unsure."
          inputMode="decimal"
          autoComplete="off"
          value={draft.deferrablePct}
          error={errors.deferrablePct}
          onChange={(e) => onChange({ deferrablePct: e.target.value })}
        />
      </div>

      {warnings.map((w) => (
        <p key={w} className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          {w}
        </p>
      ))}
    </fieldset>
  );
}