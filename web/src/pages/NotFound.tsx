import ButtonLink from '../components/ui/ButtonLink';
import PageShell from '../components/layout/PageShell';

export default function NotFound() {
  return (
    <PageShell title="Page not found">
      <p>That address does not match a page on TokenWise.</p>
      <ButtonLink to="/" size="md">
        Go to the home page
      </ButtonLink>
    </PageShell>
  );
}