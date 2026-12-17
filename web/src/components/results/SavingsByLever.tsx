import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { LeverSavings } from '@tokenwise/shared';
import { formatCost } from '../../lib/format';

export default function SavingsByLever({ savings }: { savings: LeverSavings }) {
  const data = [
    { label: 'Model downgrade', value: savings.downgrade },
    { label: 'Smart routing', value: savings.routing },
    { label: 'Prompt caching', value: savings.caching },
    { label: 'Batch processing', value: savings.batch },
  ];
  const summary = data.map((d) => `${d.label} ${formatCost(d.value)}`).join(', ');

  return (
    <div role="img" aria-label={`Monthly savings by lever: ${summary}`} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="label" width={160} axisLine={false} tickLine={false} />
          <Tooltip formatter={(v: unknown) => [formatCost(Number(v)), 'Saved per month']} />
          <Bar dataKey="value" fill="#2f5bff" radius={[0, 8, 8, 0]} barSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}