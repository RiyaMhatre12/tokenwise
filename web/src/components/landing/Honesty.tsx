import ButtonLink from '../ui/ButtonLink';

export default function Honesty() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-24 sm:px-8">
      <div className="grid items-center gap-8 rounded-3xl bg-ink p-8 text-white sm:p-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight">
            Already spending efficiently? We will tell you.
          </h2>
          <p className="mt-4 max-w-xl text-white/80">
            If your savings come out small, the report says so and explains why. We do not stretch the numbers, and you
            can ask for a price-drop alert instead.
          </p>
        </div>
        <div className="lg:justify-self-end">
          <ButtonLink to="/analyze" variant="secondary">
            Analyze My AI Spend
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}