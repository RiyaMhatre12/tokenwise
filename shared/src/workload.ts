import { z } from 'zod';
import {
  getModel,
  getProvider,
  hasVerifiedPricing,
  providerIdSchema,
  qualityRequirementSchema,
  taskTypeSchema,
} from './catalog';

export const WORKLOAD_LIMITS = {
  maxRequestsPerMonth: 10_000_000_000,
  maxTokensPerRequest: 2_000_000,
  maxWorkloads: 20,
} as const;

/** A validated workload. This is what the cost engine will receive. */
export const workloadSchema = z.object({
  id: z.string().min(1),
  provider: providerIdSchema,
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(0).max(WORKLOAD_LIMITS.maxRequestsPerMonth),
  inputTokens: z.number().int().min(0).max(WORKLOAD_LIMITS.maxTokensPerRequest),
  outputTokens: z.number().int().min(0).max(WORKLOAD_LIMITS.maxTokensPerRequest),
  taskType: taskTypeSchema,
  quality: qualityRequirementSchema,
  repeatedPrefixPct: z.number().min(0).max(100),
  deferrablePct: z.number().min(0).max(100),
});
export type Workload = z.infer<typeof workloadSchema>;

/**
 * What the form edits. Every field is a string so that people can type freely
 * ("40,000", or an empty box) before the value is checked.
 */
export const workloadDraftSchema = z.object({
  id: z.string().min(1),
  provider: z.string(),
  modelId: z.string(),
  requestsPerMonth: z.string(),
  inputTokens: z.string(),
  outputTokens: z.string(),
  taskType: z.string(),
  quality: z.string(),
  repeatedPrefixPct: z.string(),
  deferrablePct: z.string(),
});
export type WorkloadDraft = z.infer<typeof workloadDraftSchema>;

/** Used to read saved drafts back from localStorage. */
export const workloadDraftListSchema = z.array(workloadDraftSchema).max(WORKLOAD_LIMITS.maxWorkloads);

export type WorkloadField = Exclude<keyof WorkloadDraft, 'id'>;
export type WorkloadErrors = Partial<Record<WorkloadField, string>>;

export type WorkloadValidation =
  | { ok: true; workload: Workload; warnings: string[] }
  | { ok: false; errors: WorkloadErrors };

/**
 * A new row. Percentages start at 0 so that no caching or batch savings are assumed
 * until the person says they apply. Provider, model, task and quality must be chosen.
 */
export function createEmptyDraft(id: string): WorkloadDraft {
  return {
    id,
    provider: '',
    modelId: '',
    requestsPerMonth: '',
    inputTokens: '',
    outputTokens: '',
    taskType: '',
    quality: '',
    repeatedPrefixPct: '0',
    deferrablePct: '0',
  };
}

const WHOLE_NUMBER = /^\d+$/;
const DECIMAL_NUMBER = /^\d+(\.\d+)?$/;

function cleanNumberText(raw: string): string {
  return raw.replace(/[,\s]/g, '');
}

function parseWholeNumber(raw: string, max: number): { value: number } | { error: string } {
  const text = cleanNumberText(raw);
  if (text === '') return { error: 'Required' };
  if (!WHOLE_NUMBER.test(text)) return { error: 'Enter a whole number, such as 40,000' };
  const value = Number(text);
  if (value > max) return { error: `Must be at most ${max.toLocaleString('en-US')}` };
  return { value };
}

function parsePercent(raw: string): { value: number } | { error: string } {
  const text = cleanNumberText(raw);
  if (text === '') return { error: 'Required. Enter 0 if none.' };
  if (!DECIMAL_NUMBER.test(text)) return { error: 'Enter a number between 0 and 100' };
  const value = Number(text);
  if (value > 100) return { error: 'Enter a number between 0 and 100' };
  return { value };
}

export function formatCount(value: number): string {
  return value.toLocaleString('en-US');
}

/** Checks one form row. Returns the validated workload, or a message for each field that is wrong. */
export function validateWorkloadDraft(draft: WorkloadDraft): WorkloadValidation {
  const errors: WorkloadErrors = {};

  const providerResult = providerIdSchema.safeParse(draft.provider);
  if (!providerResult.success) errors.provider = 'Choose a provider';

  let modelId = '';
  if (draft.modelId === '') {
    errors.modelId = 'Choose a model';
  } else {
    const model = getModel(draft.modelId);
    if (!model) {
      errors.modelId = 'Choose a model from the list';
    } else if (providerResult.success && model.provider !== providerResult.data) {
      errors.modelId = 'This model belongs to a different provider';
    } else if (!hasVerifiedPricing(model)) {
      errors.modelId = 'Prices for this model are not verified, so it cannot be analyzed';
    } else {
      modelId = model.id;
    }
  }

  const requests = parseWholeNumber(draft.requestsPerMonth, WORKLOAD_LIMITS.maxRequestsPerMonth);
  if ('error' in requests) errors.requestsPerMonth = requests.error;

  const input = parseWholeNumber(draft.inputTokens, WORKLOAD_LIMITS.maxTokensPerRequest);
  if ('error' in input) errors.inputTokens = input.error;

  const output = parseWholeNumber(draft.outputTokens, WORKLOAD_LIMITS.maxTokensPerRequest);
  if ('error' in output) errors.outputTokens = output.error;

  const taskResult = taskTypeSchema.safeParse(draft.taskType);
  if (!taskResult.success) errors.taskType = 'Choose a task type';

  const qualityResult = qualityRequirementSchema.safeParse(draft.quality);
  if (!qualityResult.success) errors.quality = 'Choose a quality requirement';

  const prefix = parsePercent(draft.repeatedPrefixPct);
  if ('error' in prefix) errors.repeatedPrefixPct = prefix.error;

  const deferrable = parsePercent(draft.deferrablePct);
  if ('error' in deferrable) errors.deferrablePct = deferrable.error;

  if (
    Object.keys(errors).length > 0 ||
    !providerResult.success ||
    'error' in requests ||
    'error' in input ||
    'error' in output ||
    !taskResult.success ||
    !qualityResult.success ||
    'error' in prefix ||
    'error' in deferrable
  ) {
    return { ok: false, errors };
  }

  const workload = workloadSchema.parse({
    id: draft.id,
    provider: providerResult.data,
    modelId,
    requestsPerMonth: requests.value,
    inputTokens: input.value,
    outputTokens: output.value,
    taskType: taskResult.data,
    quality: qualityResult.data,
    repeatedPrefixPct: prefix.value,
    deferrablePct: deferrable.value,
  });

  return { ok: true, workload, warnings: getWorkloadWarnings(workload) };
}

/** Things that are allowed but that the person should know about. */
export function getWorkloadWarnings(workload: Workload): string[] {
  const warnings: string[] = [];
  const model = getModel(workload.modelId);
  if (model?.priceValidUpToInputTokens != null && workload.inputTokens > model.priceValidUpToInputTokens) {
    warnings.push(
      `The listed price for ${model.name} covers prompts up to ${formatCount(model.priceValidUpToInputTokens)} tokens. ` +
        'Longer prompts cost more, so costs here would be understated.',
    );
  }
  const provider = getProvider(workload.provider);
  if (provider?.catalogStatus === 'pending') {
    warnings.push(`${provider.label} prices are not verified yet.`);
  }
  return warnings;
}