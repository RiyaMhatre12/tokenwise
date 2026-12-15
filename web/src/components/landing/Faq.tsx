import { FAQS } from '../../content/landing';

export default function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 pt-24 sm:px-8">
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Questions people ask</h2>
      <div className="mt-8 divide-y divide-mist border-y border-mist">
        {FAQS.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {item.q}
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                className="shrink-0 text-brand-blue transition-transform duration-200 group-open:rotate-45"
              >
                <path d="M10 4v12M4 10h12" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="mt-3 max-w-prose text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}