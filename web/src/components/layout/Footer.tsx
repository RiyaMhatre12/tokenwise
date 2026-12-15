import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

const PRODUCT = [
  { label: 'Analyze My AI Spend', to: '/analyze' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Savings levers', to: '/#levers' },
  { label: 'FAQ', to: '/#faq' },
];

const TRUST = [
  { label: 'Privacy and methodology', to: '/privacy' },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-mist bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-ink-soft">
            Estimate your monthly LLM API spend and see where it can come down.
          </p>
        </div>
        <nav aria-label="Product">
          <h2 className="font-display text-sm font-semibold">Product</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {PRODUCT.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Trust">
          <h2 className="font-display text-sm font-semibold">Trust</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {TRUST.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-mist">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-ink-soft sm:px-8">
          Example figures on this site are illustrative. Your report uses your own numbers and prices from official
          provider pages.
        </p>
      </div>
    </footer>
  );
}