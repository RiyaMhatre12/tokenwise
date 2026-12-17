const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const usdSmall = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatUsd(value: number): string {
  return usd.format(value);
}

/** Keeps cents on small amounts, so a few cents do not show as $0. */
export function formatCost(value: number): string {
  return (Math.abs(value) < 100 ? usdSmall : usd).format(value);
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}