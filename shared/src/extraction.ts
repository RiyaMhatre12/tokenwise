import { z } from 'zod';
import { CATALOG, PROVIDER_IDS, hasVerifiedPricing, qualityRequirementSchema, taskTypeSchema } from './catalog';
import type { WorkloadDraft, WorkloadField } from './workload';

export const MAX_DESCRIPTION_CHARS = 4000;

export const extractRequestSchema = z.object({
  description: z.string().trim().min(10).max(MAX_DESCRIPTION_CHARS),
});

const modelIds = CATALOG.filter(hasVerifiedPricing).map((m) => m.id);

const extractedWorkloadSchema = z.object({
  provider: z.enum(PROVIDER_IDS).nullable(),
  modelId: z.enum(modelIds).nullable(),
  requests: z.object({ count: z.number(), per: z.enum(['day', 'week', 'month']) }).nullable(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),
  taskType: taskTypeSchema.nullable(),
  quality: qualityRequirementSchema.nullable(),
  repeatedPrefixPct: z.number().nullable(),
  deferrablePct: z.number().nullable(),
  inferredFields: z.array(
    z.enum([
      'provider', 'modelId', 'requests', 'inputTokens', 'outputTokens',
      'taskType', 'quality', 'repeatedPrefixPct', 'deferrablePct',
    ]),
  ),
});

export const extractionSchema = z.object({ workloads: z.array(extractedWorkloadSchema) });
export type Extraction = z.infer<typeof extractionSchema>;

export interface ExtractedRow {
  draft: Omit<WorkloadDraft, 'id'>;
  inferred: WorkloadField[];
}

const PER_MONTH = { day: 30, week: 52 / 12, month: 1 } as const;
const text = (value: number | string | null) => (value === null ? '' : String(value));

export function toExtractedRow(w: Extraction['workloads'][number]): ExtractedRow {
  const model = CATALOG.find((m) => m.id === w.modelId);
  const inferred = new Set<WorkloadField>(
    w.inferredFields.map((f) => (f === 'requests' ? 'requestsPerMonth' : f)),
  );
  if (w.requests && w.requests.per !== 'month') inferred.add('requestsPerMonth');

  return {
    draft: {
      provider: model?.provider ?? text(w.provider),
      modelId: text(w.modelId),
      requestsPerMonth: w.requests ? String(Math.round(w.requests.count * PER_MONTH[w.requests.per])) : '',
      inputTokens: text(w.inputTokens),
      outputTokens: text(w.outputTokens),
      taskType: text(w.taskType),
      quality: text(w.quality),
      repeatedPrefixPct: text(w.repeatedPrefixPct),
      deferrablePct: text(w.deferrablePct),
    },
    inferred: [...inferred],
  };
}