import { Suspense, lazy, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { PROVIDERS, analyzeWorkloads, getModel, getProvider, workloadSchema, type Workload } from '@tokenwise/shared';
import { formatCost, formatPercent } from '../lib/format';

const SavingsByLever = lazy(() => import('../components/results/SavingsByLever'));
const stateSchema = z.object({ workloads: z.array(workloadSchema).min(1) });
const card = 'mt-6 rounded-3xl border border-mist bg-white p-6';
const name = (id: string) => getModel(id)?.name ?? id;
const clamp = (text: string) => Math.min(100, Math.max(0, Number(text) || 0));

function tradeOffs(modelId: string, w: Workload): string {
  const model = getModel(modelId);
  const current = getModel(w.modelId);
  if (!model || !current) return '';
  const notes: string[] = [];
  if (model.id === current.id) notes.push('no migration needed');
  else if (model.provider !== current.provider) {
    notes.push(`moving to ${getProvider(model.provider)?.label} needs integration work`);
  }
  if (model.quality[w.taskType] < current.quality[w.taskType]) notes.push('lower assumed quality tier');
  if (model.pricing?.batch === null) notes.push('no listed batch price');
  return notes.join('; ') || 'test quality on your own prompts first';
}

export default function Results() {
  const parsed = stateSchema.safeParse(useLocation().state);
  const [hitRate, setHitRate] = useState('80');
  const [simple, setSimple] = useState('0');
  if (!parsed.success) return <Navigate to="/analyze" replace />;

  const { workloads } = parsed.data;
  const analysis = analyzeWorkloads(workloads, {
    cacheHitRatePct: clamp(hitRate),
    simpleSharePct: clamp(simple),
  });
  const { totals, verdict } = analysis;
  const stats = [
    ['Current per month', formatCost(totals.baselineCost)],
    ['Optimized per month', formatCost(totals.optimizedCost)],
    ['Monthly savings', formatCost(totals.monthlySaving)],
    ['Annual savings', formatCost(totals.annualSaving)],
    ['Reduction', formatPercent(totals.reductionPct)],
  ];
  const controls = [
    ['Cache hit rate (%)', hitRate, setHitRate],
    ['Simple requests to route to a small model (%)', simple, setSimple],
  ] as const;

  return (
    <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
      <h1 className="font-display text-4xl font-bold">Your results</h1>
      <Link to="/analyze" className="mt-2 inline-block font-semibold text-brand-blue">
        Edit workloads
      </Link>

      {!analysis.complete && (
        <p role="alert" className="mt-6 rounded-2xl bg-amber-50 p-4 text-amber-900">
          Some workloads could not be calculated and are left out of the totals.
        </p>
      )}

      {verdict !== 'not_calculated' && (
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-mist bg-white px-5 py-4">
              <dt className="text-sm text-ink-soft">{label}</dt>
              <dd className="font-display text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {verdict === 'already_efficient' && (
        <p className={card}>
          Your setup is already efficient, with under $50 a month to gain. Price-drop alerts are not available yet.
        </p>
      )}
      {verdict === 'high_savings' && (
        <p className={card}>
          <strong>You could save over $1,000 a month.</strong> A Meterline consultation can check these estimates.
          Booking link to be added.
        </p>
      )}
      {totals.meterlineSaving > 0 && (
        <p className="mt-4 text-sm text-ink-soft">
          Assignment assumption, not a verified offer: a 20% Meterline committed-capacity discount would take the
          optimized cost to {formatCost(totals.costWithMeterline)}. It is not included in the savings above.
        </p>
      )}

      <section className={card}>
        <h2 className="font-display text-xl font-semibold">Assumptions you can change</h2>
        {controls.map(([label, value, set]) => (
          <label key={label} className="mt-3 block text-sm font-semibold">
            {label}
            <input
              type="number"
              min={0}
              max={100}
              value={value}
              onChange={(e) => set(e.target.value)}
              className="mt-1 block w-32 rounded-xl border border-mist px-3 py-2"
            />
          </label>
        ))}
      </section>

      {totals.monthlySaving > 0 && (
        <section className={card}>
          <h2 className="font-display text-xl font-semibold">Savings by lever</h2>
          <Suspense fallback={<p>Loading chart…</p>}>
            <SavingsByLever savings={totals.savings} />
          </Suspense>
        </section>
      )}

      {analysis.workloads.map((r, i) => {
        const w = workloads[i];
        if (!w) return null;
        return (
          <section key={r.workloadId} className={card}>
            <h2 className="font-display text-xl font-semibold">Workload {i + 1}</h2>
            {r.status === 'unavailable' ? (
              <p className="mt-2">{r.reason}</p>
            ) : (
              <>
                <p className="mt-2">
                  {r.recommendedModelId === r.currentModelId ? 'Stay on' : 'Switch to'} {name(r.recommendedModelId)}
                  {r.routedModelId ? `, routing simple requests to ${name(r.routedModelId)}` : ''}
                  {r.usesCaching ? ', with prompt caching' : ''}
                  {r.usesBatch ? ', with batch processing' : ''}: {formatCost(r.baselineCost)} now,{' '}
                  {formatCost(r.optimizedCost)} estimated.
                </p>
                {r.cacheMinimumUnverified && (
                  <p className="mt-2 text-sm text-amber-800">
                    Check the minimum cacheable prompt size. The pricing page does not state it.
                  </p>
                )}
                <ul className="mt-4 flex flex-col gap-3">
                  {r.options.map((o) => {
                    const model = getModel(o.modelId);
                    return (
                      <li key={o.modelId} className="rounded-2xl bg-paper px-5 py-4 text-sm">
                        <strong>{name(o.modelId)}</strong> ({model?.sizeClass}): {formatCost(o.monthlyCost)} a month.
                        List price ${model?.pricing?.inputPerMTok} input, ${model?.pricing?.outputPerMTok} output per 1M
                        tokens.
                        <br />
                        Trade-offs: {tradeOffs(o.modelId, w)}.
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>
        );
      })}

      <section className={card}>
        <h2 className="font-display text-xl font-semibold">How this is calculated</h2>
        <p className="mt-2 text-sm">
          Levers apply in order (downgrade, routing, caching, batch), so savings are not counted twice. Quality tiers are
          editorial assumptions, not benchmarks. Token counts are assumed to be the same on every model. Caching is left
          out where a provider does not explain its terms. DeepSeek uses peak prices.
        </p>
        <ul className="mt-3 text-sm">
          {PROVIDERS.filter((p) => p.verifiedOn).map((p) => (
            <li key={p.id}>
              <a href={p.pricingUrl} target="_blank" rel="noreferrer" className="text-brand-blue underline">
                {p.label} pricing
              </a>
              , read {p.verifiedOn}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}