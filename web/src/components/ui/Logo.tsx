export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="tw-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2f5bff" />
            <stop offset="1" stopColor="#7c4dff" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#tw-logo)" />
        <rect x="7" y="7" width="4" height="18" rx="2" fill="#fff" />
        <rect x="14" y="12" width="4" height="13" rx="2" fill="#fff" opacity=".85" />
        <rect x="21" y="18" width="4" height="7" rx="2" fill="#fff" opacity=".7" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight">TokenWise</span>
    </span>
  );
}