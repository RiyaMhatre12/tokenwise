import type { ReactNode } from 'react';

interface PageShellProps {
  title: string;
  children: ReactNode;
}

export default function PageShell({ title, children }: PageShellProps) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">{title}</h1>
      <div className="mt-6 space-y-4 text-ink-soft">{children}</div>
    </div>
  );
}