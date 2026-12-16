import { describe, expect, it } from 'vitest';
import { qualityForSizeClass } from '../catalog';
import type { CatalogModel, SizeClass } from '../catalog';
import { analyzeWorkloads } from '../engine';
import type { Workload } from '../workload';

function model(id: string, sizeClass: SizeClass, input: number, extra: Partial<CatalogModel> = {}): CatalogModel {
  return {
    id,
    provider: 'anthropic',
    name: id,
    sizeClass,
    legacy: false,
    preview: false,
    pricingStatus: 'verified',
    pricing: {
      inputPerMTok: input,
      outputPerMTok: input * 2,
      caching: {
        status: 'documented',
        readPerMTok: input / 10,
        writePerMTok: input * 1.25,
        storagePerMTokHour: null,
        minTokens: null,
      },
      batch: { inputPerMTok: input / 2, outputPerMTok: input },
    },
    priceValidUpToInputTokens: null,
    quality: qualityForSizeClass(sizeClass),
    notes: [],
    ...extra,
  };
}

const big = model('big', 'flagship', 10);
const mid = model('mid', 'mid', 2);
const small = model('small', 'small', 1);
const catalog = [big, mid, small];

function workload(extra: Partial<Workload> = {}): Workload {
  return {
    id: 'w1',
    provider: 'anthropic',
    modelId: 'big',
    requestsPerMonth: 1_000_000,
    inputTokens: 1000,
    outputTokens: 500,
    taskType: 'chat',
    quality: 'good_enough',
    repeatedPrefixPct: 50,
    deferrablePct: 40,
    ...extra,
  };
}

const routing = { simpleSharePct: 25 };

describe('analyzeWorkloads', () => {
  it('applies the levers in sequence', () => {
    const { totals, verdict } = analyzeWorkloads([workload()], routing, catalog);
    expect(totals.baselineCost).toBeCloseTo(20_000, 6);
    expect(totals.savings.downgrade).toBeCloseTo(16_000, 6);
    expect(totals.savings.routing).toBeCloseTo(500, 6);
    expect(totals.savings.caching).toBeCloseTo(586.25, 6);
    expect(totals.savings.batch).toBeCloseTo(465.5, 6);
    expect(totals.optimizedCost).toBeCloseTo(2448.25, 6);
    expect(totals.meterlineSaving).toBeCloseTo(349.65, 6);
    expect(verdict).toBe('high_savings');
  });

  it('does not double-count overlapping levers', () => {
    const { totals } = analyzeWorkloads([workload()], routing, catalog);
    const { downgrade, routing: routed, caching, batch } = totals.savings;
    expect(downgrade + routed + caching + batch).toBeCloseTo(totals.monthlySaving, 6);

    const alone = (w: Workload, models: CatalogModel[]) =>
      analyzeWorkloads([w], {}, models).totals.monthlySaving;
    const separately =
      alone(workload({ repeatedPrefixPct: 0, deferrablePct: 0 }), catalog) +
      alone(workload({ deferrablePct: 0 }), [big]) +
      alone(workload({ repeatedPrefixPct: 0 }), [big]);
    expect(totals.monthlySaving).toBeLessThan(separately);
  });

  it('reports an efficient workload without counting the Meterline discount', () => {
    const w = workload({ modelId: 'small', quality: 'cheapest', repeatedPrefixPct: 0, deferrablePct: 0 });
    const result = analyzeWorkloads([w], {}, catalog);
    expect(result.totals.monthlySaving).toBe(0);
    expect(result.totals.meterlineSaving).toBeCloseTo(400, 6);
    expect(result.verdict).toBe('already_efficient');
  });

  it('handles zero requests', () => {
    const { totals } = analyzeWorkloads([workload({ requestsPerMonth: 0 })], routing, catalog);
    expect(totals.baselineCost).toBe(0);
    expect(totals.optimizedCost).toBe(0);
    expect(totals.reductionPct).toBe(0);
  });

  it('handles very large volumes', () => {
    const w = workload({ requestsPerMonth: 10_000_000_000, inputTokens: 1_000_000 });
    const { totals } = analyzeWorkloads([w], {}, catalog);
    expect(totals.baselineCost).toBe(100_100_000_000);
    expect(Number.isFinite(totals.optimizedCost)).toBe(true);
  });

  it('does not calculate a model with missing prices', () => {
    const unpriced = model('big', 'flagship', 10, { pricingStatus: 'unverified', pricing: null });
    const result = analyzeWorkloads([workload()], {}, [unpriced, mid]);
    expect(result.workloads[0]?.status).toBe('unavailable');
    expect(result.complete).toBe(false);
    expect(result.verdict).toBe('not_calculated');
  });

  it('does not price prompts beyond the listed range', () => {
    const limited = model('big', 'flagship', 10, { priceValidUpToInputTokens: 500 });
    const result = analyzeWorkloads([workload()], {}, [limited]);
    expect(result.workloads[0]?.status).toBe('unavailable');
  });

  it('rejects invalid inputs and assumptions', () => {
    for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const result = analyzeWorkloads([workload({ requestsPerMonth: bad })], {}, catalog);
      expect(result.workloads[0]?.status).toBe('unavailable');
    }
    expect(() => analyzeWorkloads([workload()], { simpleSharePct: 101 }, catalog)).toThrow();
  });

  it('ignores caching that the provider does not explain', () => {
    const base = model('big', 'flagship', 10);
    const unclear: CatalogModel = {
      ...base,
      pricing: base.pricing && {
        ...base.pricing,
        caching: { ...base.pricing.caching, status: 'unclear' },
      },
    };
    const { totals } = analyzeWorkloads([workload()], {}, [unclear]);
    expect(totals.savings.caching).toBe(0);
  });

  it('never recommends a legacy or preview model', () => {
    const old = model('old', 'flagship', 0.01, { legacy: true });
    const preview = model('preview', 'flagship', 0.01, { preview: true });
    const result = analyzeWorkloads([workload()], {}, [...catalog, old, preview]);
    const first = result.workloads[0];
    expect(first?.status === 'ok' && first.recommendedModelId).toBe('mid');
  });
});