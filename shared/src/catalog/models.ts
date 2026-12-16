import { qualityForSizeClass } from './quality';
import type { CatalogModel, Caching, Pricing, ProviderId, ProviderInfo, SizeClass } from './types';

// Every price below was read from the provider's official pricing page (see PRICING_SOURCES.md).
// Prices are USD per 1,000,000 tokens. Never add a number here that is not on an official page.

export const PROVIDERS: ProviderInfo[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    pricingUrl: 'https://developers.openai.com/api/docs/pricing',
    verifiedOn: '2026-12-14',
    catalogStatus: 'verified',
    note: 'Page copy read on 2026-12-14. The page has no date of its own.',
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    pricingUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    verifiedOn: '2026-12-15',
    catalogStatus: 'verified',
    note: 'Read on 2026-12-15. The page has no date of its own.',
  },
  {
    id: 'google',
    label: 'Google Gemini',
    pricingUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    verifiedOn: '2026-12-15',
    catalogStatus: 'verified',
    note: 'Read on 2026-12-15. The page has no date of its own.',
  },
  {
    id: 'mistral',
    label: 'Mistral',
    pricingUrl: 'https://docs.mistral.ai/models/pricing',
    verifiedOn: '2026-12-15',
    catalogStatus: 'verified',
    note: 'Read on 2026-12-15. The page has no date of its own.',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    pricingUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    verifiedOn: '2026-12-14',
    catalogStatus: 'verified',
    note: 'Page copy read on 2026-12-14. DeepSeek lists only two models, so there is no separate mid-tier.',
  },
  {
    id: 'groq',
    label: 'Groq',
    pricingUrl: 'https://console.groq.com/docs/pricing',
    verifiedOn: null,
    catalogStatus: 'pending',
    note: "Prices could not be read from Groq's own pricing page, so no Groq models are listed and nothing is calculated for them.",
  },
];

interface ModelInput {
  id: string;
  provider: ProviderId;
  name: string;
  sizeClass: SizeClass;
  pricing: Pricing;
  priceValidUpToInputTokens?: number;
  legacy?: boolean;
  preview?: boolean;
  notes?: string[];
}

function verified(m: ModelInput): CatalogModel {
  return {
    id: m.id,
    provider: m.provider,
    name: m.name,
    sizeClass: m.sizeClass,
    legacy: m.legacy ?? false,
    preview: m.preview ?? false,
    pricingStatus: 'verified',
    pricing: m.pricing,
    priceValidUpToInputTokens: m.priceValidUpToInputTokens ?? null,
    quality: qualityForSizeClass(m.sizeClass),
    notes: m.notes ?? [],
  };
}

function batch(inputPerMTok: number, outputPerMTok: number) {
  return { inputPerMTok, outputPerMTok };
}

// OpenAI lists cached-input prices and unexplained "write" columns, so caching is marked unclear.
function openaiCaching(readPerMTok: number): Caching {
  return { status: 'unclear', readPerMTok, writePerMTok: null, storagePerMTokHour: null, minTokens: null };
}

// Anthropic charges for cache writes (5-minute price used) and cache reads.
function anthropicCaching(readPerMTok: number, writePerMTok: number): Caching {
  return { status: 'documented', readPerMTok, writePerMTok, storagePerMTokHour: null, minTokens: null };
}

// Gemini charges a cache-read price plus an hourly storage fee.
function googleCaching(readPerMTok: number, storagePerMTokHour: number): Caching {
  return { status: 'documented', readPerMTok, writePerMTok: null, storagePerMTokHour, minTokens: null };
}

// Mistral and DeepSeek list a cached-input (cache hit) price and no separate write or storage fee.
function readOnlyCaching(readPerMTok: number): Caching {
  return { status: 'documented', readPerMTok, writePerMTok: null, storagePerMTokHour: null, minTokens: null };
}

const OPENAI_SHORT_CONTEXT = 272_000;
const OLDER_GEN_NOTE = 'Older generation, so it is never recommended. Batch price not checked.';

export const CATALOG: CatalogModel[] = [
  // ---------------------------------------------------------------- OpenAI
  verified({
    id: 'gpt-6.3-astra',
    provider: 'openai',
    name: 'GPT-6.3 Astra',
    sizeClass: 'flagship',
    priceValidUpToInputTokens: OPENAI_SHORT_CONTEXT,
    pricing: { inputPerMTok: 8, outputPerMTok: 40, caching: openaiCaching(0.4), batch: batch(4, 20) },
    notes: ['The listed price covers prompts up to 272K tokens. Longer prompts cost more.'],
  }),
  verified({
    id: 'gpt-6.2-sol',
    provider: 'openai',
    name: 'GPT-6.2 Sol',
    sizeClass: 'mid',
    priceValidUpToInputTokens: OPENAI_SHORT_CONTEXT,
    pricing: { inputPerMTok: 2, outputPerMTok: 10, caching: openaiCaching(0.1), batch: batch(1, 5) },
    notes: ['The listed price covers prompts up to 272K tokens. Longer prompts cost more.'],
  }),
  verified({
    id: 'gpt-6.1-terra',
    provider: 'openai',
    name: 'GPT-6.1 Terra',
    sizeClass: 'mid',
    priceValidUpToInputTokens: OPENAI_SHORT_CONTEXT,
    pricing: { inputPerMTok: 1, outputPerMTok: 5, caching: openaiCaching(0.05), batch: batch(0.5, 2.5) },
    notes: ['The listed price covers prompts up to 272K tokens. Longer prompts cost more.'],
  }),
  verified({
    id: 'gpt-6-luna',
    provider: 'openai',
    name: 'GPT-6 Luna',
    sizeClass: 'small',
    priceValidUpToInputTokens: OPENAI_SHORT_CONTEXT,
    pricing: { inputPerMTok: 0.1, outputPerMTok: 0.5, caching: openaiCaching(0.01), batch: batch(0.05, 0.25) },
    notes: ['The listed price covers prompts up to 272K tokens. Longer prompts cost more.'],
  }),
  verified({
    id: 'gpt-4.1',
    provider: 'openai',
    name: 'GPT-4.1',
    sizeClass: 'mid',
    legacy: true,
    pricing: { inputPerMTok: 2, outputPerMTok: 8, caching: openaiCaching(0.5), batch: batch(1, 4) },
    notes: ['Older generation, so it is never recommended.'],
  }),
  verified({
    id: 'gpt-4.1-mini',
    provider: 'openai',
    name: 'GPT-4.1 mini',
    sizeClass: 'small',
    legacy: true,
    pricing: { inputPerMTok: 0.4, outputPerMTok: 1.6, caching: openaiCaching(0.1), batch: null },
    notes: [OLDER_GEN_NOTE],
  }),
  verified({
    id: 'gpt-4o',
    provider: 'openai',
    name: 'GPT-4o',
    sizeClass: 'mid',
    legacy: true,
    pricing: { inputPerMTok: 2.5, outputPerMTok: 10, caching: openaiCaching(1.25), batch: null },
    notes: [OLDER_GEN_NOTE],
  }),
  verified({
    id: 'gpt-4o-mini',
    provider: 'openai',
    name: 'GPT-4o mini',
    sizeClass: 'small',
    legacy: true,
    pricing: { inputPerMTok: 0.15, outputPerMTok: 0.6, caching: openaiCaching(0.075), batch: null },
    notes: [OLDER_GEN_NOTE],
  }),

  // ------------------------------------------------------------- Anthropic
  verified({
    id: 'claude-fable-5-2',
    provider: 'anthropic',
    name: 'Claude Fable 5.2',
    sizeClass: 'flagship',
    pricing: { inputPerMTok: 8, outputPerMTok: 40, caching: anthropicCaching(0.2, 10), batch: batch(4, 20) },
    notes: ['Priced above Claude Opus 5.5. Both are treated as the same quality tier.'],
  }),
  verified({
    id: 'claude-opus-5-5',
    provider: 'anthropic',
    name: 'Claude Opus 5.5',
    sizeClass: 'flagship',
    pricing: { inputPerMTok: 4, outputPerMTok: 20, caching: anthropicCaching(0.2, 5), batch: batch(2, 10) },
  }),
  verified({
    id: 'claude-sonnet-5-5',
    provider: 'anthropic',
    name: 'Claude Sonnet 5.5',
    sizeClass: 'mid',
    pricing: { inputPerMTok: 2, outputPerMTok: 10, caching: anthropicCaching(0.1, 2.5), batch: batch(1, 5) },
  }),
  verified({
    id: 'claude-haiku-5-5',
    provider: 'anthropic',
    name: 'Claude Haiku 5.5',
    sizeClass: 'small',
    priceValidUpToInputTokens: 100_000,
    pricing: { inputPerMTok: 0.1, outputPerMTok: 0.5, caching: anthropicCaching(0.01, 0.125), batch: batch(0.05, 0.25) },
    notes: ['The listed price covers prompts up to 100K tokens. Above that the page lists $0.50 input and $2.50 output.'],
  }),

  // --------------------------------------------------------- Google Gemini
  verified({
    id: 'gemini-3.1-pro-preview',
    provider: 'google',
    name: 'Gemini 3.1 Pro (preview)',
    sizeClass: 'flagship',
    preview: true,
    priceValidUpToInputTokens: 200_000,
    pricing: { inputPerMTok: 2, outputPerMTok: 12, caching: googleCaching(0.2, 4.5), batch: batch(1, 6) },
    notes: ['Preview model. The listed price covers prompts up to 200K tokens. Above that the page lists $4.00 input and $18.00 output.'],
  }),
  verified({
    id: 'gemini-3.5-flash',
    provider: 'google',
    name: 'Gemini 3.5 Flash',
    sizeClass: 'mid',
    pricing: { inputPerMTok: 1.5, outputPerMTok: 9, caching: googleCaching(0.15, 1), batch: batch(0.75, 4.5) },
  }),
  verified({
    id: 'gemini-3.1-flash-lite',
    provider: 'google',
    name: 'Gemini 3.1 Flash-Lite',
    sizeClass: 'small',
    pricing: { inputPerMTok: 0.25, outputPerMTok: 1.5, caching: googleCaching(0.025, 1), batch: batch(0.125, 0.75) },
    notes: ['Input price is for text, image and video. Audio input costs more.'],
  }),
  verified({
    id: 'gemini-2.5-pro',
    provider: 'google',
    name: 'Gemini 2.5 Pro',
    sizeClass: 'flagship',
    legacy: true,
    priceValidUpToInputTokens: 200_000,
    pricing: { inputPerMTok: 1.25, outputPerMTok: 10, caching: googleCaching(0.125, 4.5), batch: batch(0.625, 5) },
    notes: ['Older generation, so it is never recommended. The listed price covers prompts up to 200K tokens.'],
  }),
  verified({
    id: 'gemini-2.5-flash',
    provider: 'google',
    name: 'Gemini 2.5 Flash',
    sizeClass: 'mid',
    legacy: true,
    pricing: { inputPerMTok: 0.3, outputPerMTok: 2.5, caching: googleCaching(0.03, 1), batch: batch(0.15, 1.25) },
    notes: ['Older generation, so it is never recommended. Input price is for text, image and video.'],
  }),
  verified({
    id: 'gemini-2.5-flash-lite',
    provider: 'google',
    name: 'Gemini 2.5 Flash-Lite',
    sizeClass: 'small',
    legacy: true,
    pricing: { inputPerMTok: 0.1, outputPerMTok: 0.4, caching: googleCaching(0.01, 1), batch: batch(0.05, 0.2) },
    notes: ['Older generation, so it is never recommended. Input price is for text, image and video.'],
  }),

  // --------------------------------------------------------------- Mistral
  verified({
    id: 'mistral-large-3',
    provider: 'mistral',
    name: 'Mistral Large 3',
    sizeClass: 'flagship',
    pricing: { inputPerMTok: 0.5, outputPerMTok: 1.5, caching: readOnlyCaching(0.05), batch: null },
    notes: ['The pricing page lists no batch discount.'],
  }),
  verified({
    id: 'mistral-medium-3.5',
    provider: 'mistral',
    name: 'Mistral Medium 3.5',
    sizeClass: 'mid',
    pricing: { inputPerMTok: 1.5, outputPerMTok: 7.5, caching: readOnlyCaching(0.15), batch: null },
    notes: ['Priced above Mistral Large 3 on the pricing page. The pricing page lists no batch discount.'],
  }),
  verified({
    id: 'mistral-small-4',
    provider: 'mistral',
    name: 'Mistral Small 4',
    sizeClass: 'small',
    pricing: { inputPerMTok: 0.15, outputPerMTok: 0.6, caching: readOnlyCaching(0.015), batch: null },
    notes: ['The pricing page lists no batch discount.'],
  }),
  verified({
    id: 'ministral-3-3b',
    provider: 'mistral',
    name: 'Ministral 3 3B',
    sizeClass: 'small',
    pricing: { inputPerMTok: 0.1, outputPerMTok: 0.1, caching: readOnlyCaching(0.01), batch: null },
    notes: ['The pricing page lists no batch discount.'],
  }),

  // -------------------------------------------------------------- DeepSeek
  verified({
    id: 'deepseek-v4-pro',
    provider: 'deepseek',
    name: 'DeepSeek V4 Pro',
    sizeClass: 'flagship',
    pricing: { inputPerMTok: 1.32, outputPerMTok: 3.96, caching: readOnlyCaching(0.044), batch: null },
    notes: [
      'Peak-hour prices are shown. Off-peak prices are half: $0.66 input, $1.98 output, $0.022 cache hit.',
      'Peak hours are 01:00–04:00 and 06:00–10:00 UTC on weekdays. The pricing page lists no batch discount.',
    ],
  }),
  verified({
    id: 'deepseek-flash',
    provider: 'deepseek',
    name: 'DeepSeek Flash',
    sizeClass: 'small',
    pricing: { inputPerMTok: 0.3, outputPerMTok: 1.2, caching: readOnlyCaching(0.006), batch: null },
    notes: [
      'Peak-hour prices are shown. Off-peak prices are half: $0.15 input, $0.60 output, $0.003 cache hit.',
      'Peak hours are 01:00–04:00 and 06:00–10:00 UTC on weekdays. The pricing page lists no batch discount.',
    ],
  }),
];