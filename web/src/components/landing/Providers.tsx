import { PROVIDERS } from '../../content/landing';

export default function Providers() {
  return (
    <section id="providers" className="mx-auto max-w-6xl px-5 pt-24 sm:px-8">
      <div className="rounded-3xl border border-mist bg-white p-8 sm:p-12">
        <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Works with the providers you already use
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {PROVIDERS.map((name) => (
            <li key={name} className="rounded-full border border-mist bg-paper px-5 py-2 font-semibold">
              {name}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-ink-soft">
          We only use prices published on each provider&apos;s official pricing page. Anything we cannot verify is
          marked, and savings that depend on it are not calculated.
        </p>
      </div>
    </section>
  );
}