import { describe, expect, it } from 'vitest';
import { CATALOG, PROVIDERS, catalogModelSchema, createEmptyDraft, validateWorkloadDraft } from '../index';
import type { WorkloadDraft } from '../index';

function validDraft(overrides: Partial<WorkloadDraft> = {}): WorkloadDraft {
  return {
    ...createEmptyDraft('w1'),
    provider: 'openai',
    modelId: 'gpt-6.2-sol',
    requestsPerMonth: '40,000',
    inputTokens: '2000',
    outputTokens: '500',
    taskType: 'chat',
    quality: 'good_enough',
    repeatedPrefixPct: '40',
    deferrablePct: '10',
    ...overrides,
  };
}

describe('catalog', () => {
  it('has only valid entries with unique ids', () => {
    for (const model of CATALOG) expect(catalogModelSchema.safeParse(model).success).toBe(true);
    expect(new Set(CATALOG.map((m) => m.id)).size).toBe(CATALOG.length);
  });

  it('lists a flagship, mid and small model for each verified provider except DeepSeek', () => {
    for (const provider of PROVIDERS.filter((p) => p.catalogStatus === 'verified' && p.id !== 'deepseek')) {
      const classes = new Set(CATALOG.filter((m) => m.provider === provider.id && !m.legacy).map((m) => m.sizeClass));
      expect(classes, provider.label).toEqual(new Set(['flagship', 'mid', 'small']));
    }
  });

  it('lists no models for a provider whose prices are not verified', () => {
    for (const provider of PROVIDERS.filter((p) => p.catalogStatus === 'pending')) {
      expect(CATALOG.some((m) => m.provider === provider.id)).toBe(false);
    }
  });
});

describe('validateWorkloadDraft', () => {
  it('accepts a valid row and strips thousands separators', () => {
    const result = validateWorkloadDraft(validDraft());
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.workload.requestsPerMonth).toBe(40_000);
  });

  it('accepts zero requests', () => {
    expect(validateWorkloadDraft(validDraft({ requestsPerMonth: '0' })).ok).toBe(true);
  });

  it('rejects blank, negative, decimal and non-numeric counts', () => {
    for (const bad of ['', '-5', '1.5', 'lots']) {
      const result = validateWorkloadDraft(validDraft({ requestsPerMonth: bad }));
      expect(result.ok, bad).toBe(false);
      if (!result.ok) expect(result.errors.requestsPerMonth).toBeTruthy();
    }
  });

  it('rejects percentages outside 0 to 100', () => {
    const result = validateWorkloadDraft(validDraft({ repeatedPrefixPct: '150', deferrablePct: '-1' }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.repeatedPrefixPct).toBeTruthy();
      expect(result.errors.deferrablePct).toBeTruthy();
    }
  });

  it('rejects a model that belongs to a different provider', () => {
    const result = validateWorkloadDraft(validDraft({ provider: 'anthropic', modelId: 'gpt-6.2-sol' }));
    expect(result.ok).toBe(false);
  });

  it('rejects an unknown model and a provider with no verified models', () => {
    expect(validateWorkloadDraft(validDraft({ modelId: 'made-up-model' })).ok).toBe(false);
    expect(validateWorkloadDraft(validDraft({ provider: 'groq', modelId: '' })).ok).toBe(false);
  });

  it('accepts very large volumes within the limits', () => {
    expect(validateWorkloadDraft(validDraft({ requestsPerMonth: '5,000,000,000', inputTokens: '1,000,000' })).ok).toBe(true);
  });

  it('warns when the prompt is longer than the range the listed price covers', () => {
    const result = validateWorkloadDraft(
      validDraft({ provider: 'anthropic', modelId: 'claude-haiku-5-5', inputTokens: '150000' }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.warnings.length).toBe(1);
  });
});