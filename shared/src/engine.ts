import { z } from 'zod';
import { CATALOG, hasVerifiedPricing, meetsQuality } from './catalog';
import type { CatalogModel, Pricing } from './catalog';
import { workloadSchema } from './workload';
import type { Workload } from './workload';

export const METERLINE_DISCOUNT = 0.2; // Assignment assumption, not a verified offer.
export const ALERT_BELOW_USD = 50;
export const CONSULTATION_ABOVE_USD = 1000;

export const assumptionsSchema = z.object({
  /** Share of requests that find the repeated prefix already cached. An assumption. */
  cacheHitRatePct: z.number().min(0).max(100).default(80),
  /** Hours per month a cache is stored, for providers that charge for storage. */
  cacheStorageHoursPerMonth: z.number().min(0).max(744).default(730),
  /** Share of requests simple enough for a small model. 0 means no routing. */
  simpleSharePct: z.number().min(0).max(100).default(0),
});
export type Assumptions = z.infer<typeof assumptionsSchema>;

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
}

export interface ModelOption {
  modelId: string;
  routedModelId: string | null;
  monthlyCost: number;
}

export interface CalculatedWorkload {
  status: 'ok';
  workloadId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedModelId: string | null;
  baselineCost: number;
  savings: LeverSavings;
  /** Before the Meterline assumption. */
  optimizedCost: number;
  meterlineSaving: number;
  usesCaching: boolean;
  usesBatch: boolean;
  /** Caching is used but the provider page states no minimum prompt size. */
  cacheMinimumUnverified: boolean;
  /** Up to three cheapest options, cheapest first. */
  options: ModelOption[];
}

export interface UnavailableWorkload {
  status: 'unavailable';
  workloadId: string;
  reason: string;
}

export type WorkloadResult = CalculatedWorkload | UnavailableWorkload;

export type Verdict = 'not_calculated' | 'already_efficient' | 'savings' | 'high_savings';

export interface Analysis {
  workloads: WorkloadResult[];
  totals: {
    baselineCost: number;
    optimizedCost: number;
    savings: LeverSavings;
    monthlySaving: number;
    annualSaving: number;
    reductionPct: number;
    meterlineSaving: number;
    costWithMeterline: number;
  };
  /** False when at least one workload could not be calculated. */
  complete: boolean;
  verdict: Verdict;
  assumptions: Assumptions;
}

interface Priced {
  model: CatalogModel;
  pricing: Pricing;
}

interface Rates {
  inputPerMTok: number;
  outputPerMTok: number;
}

interface Part {
  list: number;
  afterCache: number;
  final: number;
  batchSpend: number;
  cached: boolean;
  batched: boolean;
  minimumUnverified: boolean;
}

interface Scenario extends Part {
  primary: Priced;
  routed: Priced | null;
}

/** Returns the model with its prices, or null if it cannot be priced for this workload. */
function toPriced(model: CatalogModel, workload: Workload): Priced | null {
  if (!hasVerifiedPricing(model) || model.pricing === null) return null;
  const limit = model.priceValidUpToInputTokens;
  if (limit !== null && workload.inputTokens > limit) return null;
  return { model, pricing: model.pricing };
}

function listCost(w: Workload, rates: Rates, share: number): number {
  const perRequest = w.inputTokens * rates.inputPerMTok + w.outputTokens * rates.outputPerMTok;
  return (w.requestsPerMonth * share * perRequest) / 1_000_000;
}

function cachedCost(w: Workload, pricing: Pricing, share: number, a: Assumptions) {
  const caching = pricing.caching;
  const prefix = (w.inputTokens * w.repeatedPrefixPct) / 100;
  const requests = w.requestsPerMonth * share;

  if (caching.status !== 'documented' || caching.readPerMTok === null) return null;
  if (prefix === 0 || requests === 0) return null;
  if (caching.minTokens !== null && prefix < caching.minTokens) return null;

  const hit = a.cacheHitRatePct / 100;
  const missPrice = caching.writePerMTok ?? pricing.inputPerMTok;
  const prefixPrice = hit * caching.readPerMTok + (1 - hit) * missPrice;
  const perRequest =
    (w.inputTokens - prefix) * pricing.inputPerMTok +
    prefix * prefixPrice +
    w.outputTokens * pricing.outputPerMTok;

  return {
    tokens: (requests * perRequest) / 1_000_000,
    storage: (prefix * (caching.storagePerMTokHour ?? 0) * a.cacheStorageHoursPerMonth) / 1_000_000,
  };
}

/** Prices one share of the traffic on one model. */
function pricePart(w: Workload, { pricing }: Priced, share: number, a: Assumptions): Part {
  const list = listCost(w, pricing, share);
  const cache = cachedCost(w, pricing, share, a);
  const cacheHelps = cache !== null && cache.tokens + cache.storage < list;
  const afterCache = cacheHelps ? cache.tokens + cache.storage : list;

  let best = { final: afterCache, batchSpend: 0, cached: cacheHelps, batched: false };

  // A request is either batched or cached, never both.
  const deferred = w.deferrablePct / 100;
  if (pricing.batch !== null && deferred > 0) {
    const batchSpend = listCost(w, pricing.batch, share * deferred);
    const plans = [{ final: (1 - deferred) * list + batchSpend, batchSpend, cached: false, batched: true }];
    if (cache !== null) {
      plans.push({
        final: (1 - deferred) * cache.tokens + cache.storage + batchSpend,
        batchSpend,
        cached: deferred < 1,
        batched: true,
      });
    }
    for (const plan of plans) {
      if (plan.final < best.final) best = plan;
    }
  }

  return {
    ...best,
    list,
    afterCache,
    minimumUnverified: best.cached && pricing.caching.minTokens === null,
  };
}

function buildScenario(w: Workload, primary: Priced, routed: Priced | null, a: Assumptions): Scenario {
  if (routed === null) return { ...pricePart(w, primary, 1, a), primary, routed };

  const simple = a.simpleSharePct / 100;
  const main = pricePart(w, primary, 1 - simple, a);
  const side = pricePart(w, routed, simple, a);
  return {
    primary,
    routed,
    list: main.list + side.list,
    afterCache: main.afterCache + side.afterCache,
    final: main.final + side.final,
    batchSpend: main.batchSpend + side.batchSpend,
    cached: main.cached || side.cached,
    batched: main.batched || side.batched,
    minimumUnverified: main.minimumUnverified || side.minimumUnverified,
  };
}

function analyzeWorkload(input: Workload, a: Assumptions, catalog: readonly CatalogModel[]): WorkloadResult {
  const unavailable = (reason: string): UnavailableWorkload => ({
    status: 'unavailable',
    workloadId: input.id,
    reason,
  });

  const parsed = workloadSchema.safeParse(input);
  if (!parsed.success) return unavailable('This workload has invalid values.');
  const w = parsed.data;

  const model = catalog.find((m) => m.id === w.modelId);
  if (!model || model.provider !== w.provider) return unavailable('The current model is not in the catalog.');
  const current = toPriced(model, w);
  if (!current) {
    return unavailable(`No verified price for ${model.name} at this prompt size.`);
  }

  // Legacy and preview models are never recommended.
  const recommendable = catalog
    .filter((m) => !m.legacy && !m.preview && m.id !== current.model.id)
    .map((m) => toPriced(m, w))
    .filter((p): p is Priced => p !== null);

  const baselineCost = listCost(w, current.pricing, 1);
  const primaries = [
    current,
    ...recommendable.filter(
      (p) => meetsQuality(p.model, w.taskType, w.quality) && listCost(w, p.pricing, 1) < baselineCost,
    ),
  ];
  const routers = recommendable.filter((p) => p.model.sizeClass === 'small');

  const scenarios = primaries.map((primary) => {
    let best = buildScenario(w, primary, null, a);
    if (a.simpleSharePct === 0 || primary.model.sizeClass === 'small') return best;
    for (const router of routers) {
      if (listCost(w, router.pricing, 1) >= listCost(w, primary.pricing, 1)) continue;
      const candidate = buildScenario(w, primary, router, a);
      if (candidate.final < best.final) best = candidate;
    }
    return best;
  });

  // The sort is stable, so the current model wins a tie.
  scenarios.sort((x, y) => x.final - y.final);
  const chosen = scenarios[0];
  if (!chosen) return unavailable('No option could be priced.');

  const primaryList = listCost(w, chosen.primary.pricing, 1);

  return {
    status: 'ok',
    workloadId: w.id,
    currentModelId: current.model.id,
    recommendedModelId: chosen.primary.model.id,
    routedModelId: chosen.routed?.model.id ?? null,
    baselineCost,
    savings: {
      downgrade: baselineCost - primaryList,
      routing: primaryList - chosen.list,
      caching: chosen.list - chosen.afterCache,
      batch: chosen.afterCache - chosen.final,
    },
    optimizedCost: chosen.final,
    meterlineSaving: (chosen.final - chosen.batchSpend) * METERLINE_DISCOUNT,
    usesCaching: chosen.cached,
    usesBatch: chosen.batched,
    cacheMinimumUnverified: chosen.minimumUnverified,
    options: scenarios.slice(0, 3).map((s) => ({
      modelId: s.primary.model.id,
      routedModelId: s.routed?.model.id ?? null,
      monthlyCost: s.final,
    })),
  };
}

export function analyzeWorkloads(
  workloads: Workload[],
  options: Partial<Assumptions> = {},
  catalog: readonly CatalogModel[] = CATALOG,
): Analysis {
  const assumptions = assumptionsSchema.parse(options);
  const results = workloads.map((w) => analyzeWorkload(w, assumptions, catalog));
  const ok = results.filter((r): r is CalculatedWorkload => r.status === 'ok');
  const sum = (pick: (r: CalculatedWorkload) => number) => ok.reduce((total, r) => total + pick(r), 0);

  const baselineCost = sum((r) => r.baselineCost);
  const optimizedCost = sum((r) => r.optimizedCost);
  const meterlineSaving = sum((r) => r.meterlineSaving);
  const monthlySaving = baselineCost - optimizedCost;
  const complete = ok.length === results.length;

  let verdict: Verdict = 'savings';
  if (ok.length === 0) verdict = 'not_calculated';
  else if (monthlySaving > CONSULTATION_ABOVE_USD) verdict = 'high_savings';
  else if (monthlySaving < ALERT_BELOW_USD) verdict = complete ? 'already_efficient' : 'not_calculated';

  return {
    workloads: results,
    totals: {
      baselineCost,
      optimizedCost,
      savings: {
        downgrade: sum((r) => r.savings.downgrade),
        routing: sum((r) => r.savings.routing),
        caching: sum((r) => r.savings.caching),
        batch: sum((r) => r.savings.batch),
      },
      monthlySaving,
      annualSaving: monthlySaving * 12,
      reductionPct: baselineCost === 0 ? 0 : (monthlySaving / baselineCost) * 100,
      meterlineSaving,
      costWithMeterline: optimizedCost - meterlineSaving,
    },
    complete,
    verdict,
    assumptions,
  };
}