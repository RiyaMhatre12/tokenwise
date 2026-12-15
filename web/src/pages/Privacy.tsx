import ButtonLink from '../components/ui/ButtonLink';
import PageShell from '../components/layout/PageShell';

// Placeholder: the full privacy policy and methodology are written once the engine and backend exist.
export default function Privacy() {
  return (
    <PageShell title="Privacy and methodology">
      <p>
        This page will describe how the calculator works and what data is stored. It is written after the cost engine and
        backend are built, so that it matches what the product actually does.
      </p>
      <ButtonLink to="/" variant="secondary" size="md">
        Back to home
      </ButtonLink>
    </PageShell>
  );
}