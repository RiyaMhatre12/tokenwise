import { EXAMPLE_ROWS, exampleTotals } from '../../content/landing';
import { formatPercent, formatUsd } from '../../lib/format';

export default function BillExample() {
  const totals = exampleTotals();

  return (
    <figure
      aria-labelledby="bill-title"
      className="rounded-3xl border border-mist bg-white p-6 shadow-[0_28px_70px_-28px_rgba(47,91,255,0.4)] sm:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="bill-title" className="font-display text-lg font-semibold">
          Example monthly API bill
        </h2>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800">
          Illustrative
        </span>
      </div>

      <ul className="mt-6 divide-y divide-mist">
        {EXAMPLE_ROWS.map((row, i) => (
          <li key={row.workload} className="flex items-start justify-between gap-4 py-4">
            <div>
              <p className="font-semibold">{row.workload}</p>
              <p className="text-sm text-ink-soft">{row.detail}</p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-sm text-ink-soft">
                <span className="sr-only">Current: </span>
                <s className="strike" style={{ ['--i' as string]: i }}>
                  {formatUsd(row.current)}
                </s>
              </p>
              <p className="font-display text-lg font-bold text-brand-blue">
                <span className="sr-only">Optimized: </span>
                {formatUsd(row.optimized)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <dl className="mt-2 space-y-2 border-t-2 border-ink pt-4 tabular-nums">
        <div className="flex justify-between text-ink-soft">
          <dt>Current per month</dt>
          <dd>{formatUsd(totals.current)}</dd>
        </div>
        <div className="flex justify-between text-ink-soft">
          <dt>Optimized per month</dt>
          <dd>{formatUsd(totals.optimized)}</dd>
        </div>
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-semibold">Saved per month</dt>
          <dd className="font-display text-2xl font-bold">
            {formatUsd(totals.saved)}
            <span className="ml-2 text-sm font-semibold text-brand-violet">
              {formatPercent(totals.percent)} lower
            </span>
          </dd>
        </div>
      </dl>

      <figcaption className="mt-5 text-xs text-ink-soft">
        Made-up numbers to show the layout of a report. They are not a quote or a benchmark.
      </figcaption>
    </figure>
  );
}