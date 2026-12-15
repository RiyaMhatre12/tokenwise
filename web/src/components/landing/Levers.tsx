import { Suspense, lazy } from 'react';
import { LEVERS } from '../../content/landing';

// Recharts is the heaviest dependency, so the chart loads separately from the hero.
const SavingsChart = lazy(() => import('./SavingsChart'));

function ChartPlaceholder() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-[26rem] items-center justify-center rounded-3xl border border-mist bg-white text-sm text-ink-soft"
    >
      Loading chart…
    </div>
  );
}

export default function Levers() {
  return (
    <section id="levers" className="mx-auto max-w-6xl px-5 pt-24 sm:px-8">
      <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
        Five ways your bill can come down, applied in a fixed order
      </h2>
      <p className="mt-4 max-w-2xl text-ink-soft">
        Each lever is calculated on what is left after the one before it, so the same dollar is never counted twice.
      </p>
      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_1fr]">
        <dl className="space-y-6">
          {LEVERS.map((lever) => (
            <div key={lever.title}>
              <dt className="font-display text-lg font-semibold">{lever.title}</dt>
              <dd className="mt-1 text-ink-soft">{lever.body}</dd>
            </div>
          ))}
        </dl>
        <Suspense fallback={<ChartPlaceholder />}>
          <SavingsChart />
        </Suspense>
      </div>
    </section>
  );
}