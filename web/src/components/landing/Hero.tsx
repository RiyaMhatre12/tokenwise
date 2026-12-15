import ButtonLink from '../ui/ButtonLink';
import BillExample from './BillExample';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgba(124,77,255,0.14),transparent),radial-gradient(50rem_26rem_at_0%_0%,rgba(47,91,255,0.12),transparent)]">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24">
        <div>
          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
            Stop Overpaying for AI APIs.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">
            Analyze your LLM usage, discover cheaper models, and reduce your AI infrastructure costs in minutes.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to="/analyze">Analyze My AI Spend</ButtonLink>
            <ButtonLink to="/#how-it-works" variant="secondary">
              See How It Works
            </ButtonLink>
          </div>
          <p className="mt-5 text-sm text-ink-soft">
            Free, no login. Results come from your own numbers and official provider prices.
          </p>
        </div>
        <BillExample />
      </div>
    </section>
  );
}