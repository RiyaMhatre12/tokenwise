import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'secondary';
type Size = 'md' | 'lg';

interface ButtonLinkProps {
  to: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

const base =
  'inline-flex items-center justify-center rounded-xl font-semibold transition-[box-shadow,background-color,transform] duration-200';

const variants: Record<Variant, string> = {
  primary:
    'bg-linear-to-r from-brand-blue to-brand-violet text-white shadow-[0_10px_24px_-10px_rgba(80,70,255,0.7)] hover:shadow-[0_14px_30px_-10px_rgba(80,70,255,0.8)] active:translate-y-px',
  secondary: 'border border-mist bg-white text-ink hover:border-brand-blue/40 hover:bg-white/60',
};

const sizes: Record<Size, string> = {
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export default function ButtonLink({
  to,
  variant = 'primary',
  size = 'lg',
  children,
  className = '',
}: ButtonLinkProps) {
  return (
    <Link to={to} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </Link>
  );
}