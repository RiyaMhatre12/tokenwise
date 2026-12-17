import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

const control =
  'mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm transition-colors placeholder:text-ink-soft/60 focus:border-brand-blue disabled:bg-paper disabled:text-ink-soft';

interface Messages {
  hint?: string;
  error?: string;
  inferred?: boolean;
}

interface FieldShellProps extends Messages {
  id: string;
  label: string;
  children: ReactNode;
}

function FieldShell({ id, label, hint, error, inferred, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {inferred ? (
        <p id={`${id}-inferred`} className="mt-1 text-xs font-semibold text-amber-800">
          Guessed by AI. Check this value.
        </p>
      ) : null}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-soft">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-semibold text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, { hint, error, inferred }: Messages): string | undefined {
  const ids = [inferred && `${id}-inferred`, error ? `${id}-error` : hint && `${id}-hint`];
  return ids.filter(Boolean).join(' ') || undefined;
}

function border({ error, inferred }: Messages): string {
  if (error) return 'border-red-500';
  return inferred ? 'border-amber-500' : 'border-mist';
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>, Messages {
  id: string;
  label: string;
}

export function TextField({ id, label, hint, error, inferred, className = '', ...rest }: TextFieldProps) {
  const messages = { hint, error, inferred };
  return (
    <FieldShell id={id} label={label} {...messages}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, messages)}
        className={`${control} ${border(messages)} ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>, Messages {
  id: string;
  label: string;
  placeholder: string;
  options: SelectOption[];
}

export function SelectField({ id, label, hint, error, inferred, placeholder, options, className = '', ...rest }: SelectFieldProps) {
  const messages = { hint, error, inferred };
  return (
    <FieldShell id={id} label={label} {...messages}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, messages)}
        className={`${control} ${border(messages)} ${className}`}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}