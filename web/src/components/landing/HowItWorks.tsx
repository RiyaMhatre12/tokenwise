import { STEPS } from '../../content/landing';

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-5 pt-24 sm:px-8">
      <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
        From a rough description to a report in four steps
      </h2>
      <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="border-t-2 border-ink pt-5">
            <span className="font-display text-3xl font-bold text-brand-blue" aria-hidden="true">
              {i + 1}
            </span>
            <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-ink-soft">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}