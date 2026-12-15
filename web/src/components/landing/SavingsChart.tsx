import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EXAMPLE_LEVERS } from '../../content/landing';
import { formatUsd } from '../../lib/format';

const COLORS = ['#2f5bff', '#5a62ff', '#7c4dff', '#a58bff'];

export default function SavingsChart() {
  const summary = EXAMPLE_LEVERS.map((l) => `${l.label} ${formatUsd(l.savings)}`).join(', ');

  return (
    <figure className="rounded-3xl border border-mist bg-white p-6 shadow-[0_24px_60px_-30px_rgba(47,91,255,0.35)] sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">Where example savings come from</h3>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800">
          Illustrative
        </span>
      </div>

      <div role="img" aria-label={`Bar chart of illustrative monthly savings by lever: ${summary}`} className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={EXAMPLE_LEVERS} layout="vertical" margin={{ top: 0, right: 64, bottom: 0, left: 0 }}>
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis
              type="category"
              dataKey="label"
              width={150}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#0b1530', fontSize: 14 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(47,91,255,0.06)' }}
              formatter={(value: unknown) => [formatUsd(Number(value)), 'Saved per month']}
            />
            <Bar dataKey="savings" radius={[0, 8, 8, 0]} barSize={28}>
              {EXAMPLE_LEVERS.map((lever, i) => (
                <Cell key={lever.key} fill={COLORS[i % COLORS.length]} />
              ))}
              <LabelList
                dataKey="savings"
                position="right"
                formatter={(value: unknown) => formatUsd(Number(value))}
                style={{ fill: '#0b1530', fontSize: 14, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <figcaption className="mt-4 text-xs text-ink-soft">
        Illustrative monthly savings by lever, before any committed-capacity assumption. Not real customer data.
      </figcaption>
    </figure>
  );
}