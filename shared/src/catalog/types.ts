import { z } from 'zod';

export const PROVIDER_IDS = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'] as const;
export const providerIdSchema = z.enum(PROVIDER_IDS);
export type ProviderId = z.infer<typeof providerIdSchema>;

export const TASK_TYPES = ['chat', 'classification', 'summarization', 'code', 'rag', 'agentic'] as const;
export const taskTypeSchema = z.enum(TASK_TYPES);
export type TaskType = z.infer<typeof taskTypeSchema>;

export const QUALITY_REQUIREMENTS = ['frontier', 'good_enough', 'cheapest'] as const;
export const qualityRequirementSchema = z.enum(QUALITY_REQUIREMENTS);
export type QualityRequirement = z.infer<typeof qualityRequirementSchema>;

export const SIZE_CLASSES = ['flagship', 'mid', 'small'] as const;
export const sizeClassSchema = z.enum(SIZE_CLASSES);
export type SizeClass = z.infer<typeof sizeClassSchema>;

/** 3 = frontier, 2 = strong, 1 = basic. Editorial assumptions, documented in MODEL_TIERS.md. */
export const qualityLevelSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type QualityLevel = z.infer<typeof qualityLevelSchema>;

export const qualityByTaskSchema = z.object({
  chat: qualityLevelSchema,
  classification: qualityLevelSchema,
  summarization: qualityLevelSchema,
  code: qualityLevelSchema,
  rag: qualityLevelSchema,
  agentic: qualityLevelSchema,
});
export type QualityByTask = z.infer<typeof qualityByTaskSchema>;

const pricePerMTok = z.number().finite().nonnegative();

/**
 * How a provider charges for prompt caching.
 * - documented: the pricing page gives a cache-read price (and a write or storage price where one exists)
 * - unclear: the page lists cache prices but does not explain how writes are charged
 * - unsupported: no caching
 * `minTokens` is null when the pricing page does not state a minimum cacheable prompt length.
 */
export const cachingSchema = z.object({
  status: z.enum(['documented', 'unclear', 'unsupported']),
  readPerMTok: pricePerMTok.nullable(),
  writePerMTok: pricePerMTok.nullable(),
  storagePerMTokHour: pricePerMTok.nullable(),
  minTokens: z.number().int().positive().nullable(),
});
export type Caching = z.infer<typeof cachingSchema>;

export const pricingSchema = z.object({
  /** USD per 1,000,000 input tokens. */
  inputPerMTok: pricePerMTok,
  /** USD per 1,000,000 output tokens. */
  outputPerMTok: pricePerMTok,
  caching: cachingSchema,
  /** Officially listed Batch API prices, or null when the provider's page lists none. */
  batch: z.object({ inputPerMTok: pricePerMTok, outputPerMTok: pricePerMTok }).nullable(),
});
export type Pricing = z.infer<typeof pricingSchema>;

export const catalogModelSchema = z
  .object({
    id: z.string().min(1),
    provider: providerIdSchema,
    name: z.string().min(1),
    sizeClass: sizeClassSchema,
    /** Older generation. Can be selected as a current model but is never recommended. */
    legacy: z.boolean(),
    preview: z.boolean(),
    pricingStatus: z.enum(['verified', 'unverified']),
    /** Null while unverified. Calculations that need it are disabled. */
    pricing: pricingSchema.nullable(),
    /** The listed price only covers prompts up to this many input tokens. Null = no limit stated. */
    priceValidUpToInputTokens: z.number().int().positive().nullable(),
    quality: qualityByTaskSchema,
    notes: z.array(z.string()),
  })
  .refine((m) => m.pricingStatus === 'unverified' || m.pricing !== null, {
    message: 'A verified model must have pricing',
  });
export type CatalogModel = z.infer<typeof catalogModelSchema>;

export interface ProviderInfo {
  id: ProviderId;
  label: string;
  /** Official pricing page. */
  pricingUrl: string;
  /** ISO date the prices were read from that page. */
  verifiedOn: string | null;
  /** verified: prices in the catalog. pending: not yet verified, so no models are listed. */
  catalogStatus: 'verified' | 'pending';
  note: string;
}