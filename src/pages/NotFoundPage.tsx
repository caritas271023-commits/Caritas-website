import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container, btnPrimary } from '../components/ui';

/** shown for any address that is not one of our pages */
export function NotFoundPage() {
  return (
    <section className="bg-grid flex min-h-[70vh] items-center pb-24 pt-36">
      <Container>
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Error 404</p>
        <h1 className="mt-4 text-5xl font-extrabold uppercase leading-[0.9] text-ink sm:text-7xl">Page Not Found</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/65">Sorry, this page does not exist. It may have moved, or the link may be wrong.</p>
        <Link to="/" className={`${btnPrimary} mt-8`}>
          Go to Home Page
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </Container>
    </section>
  );
}
