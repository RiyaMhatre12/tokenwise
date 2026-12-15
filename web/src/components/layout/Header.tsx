import { Link } from 'react-router-dom';
import ButtonLink from '../ui/ButtonLink';
import Logo from '../ui/Logo';

const NAV = [
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Savings levers', to: '/#levers' },
  { label: 'Providers', to: '/#providers' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Methodology', to: '/privacy' },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-mist bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link to="/" aria-label="TokenWise home">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 text-sm md:flex">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className="text-ink-soft hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
        <ButtonLink to="/analyze" size="md">
          Analyze My AI Spend
        </ButtonLink>
      </div>
    </header>
  );
}