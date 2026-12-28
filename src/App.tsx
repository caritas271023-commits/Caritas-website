import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { Loader } from './components/Loader';
import { Seo } from './components/Seo';
import { Region, SiteEditor } from './editor/SiteEditor';

gsap.registerPlugin(ScrollTrigger);

// every page is its own file, downloaded when it is needed
const PAGES: Record<string, () => Promise<{ default: ComponentType }>> = {
  '/': () => import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
  '/about': () => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
  '/products': () => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
  '/quality': () => import('./pages/QualityPage').then((m) => ({ default: m.QualityPage })),
  '/certificates': () => import('./pages/CertificatesPage').then((m) => ({ default: m.CertificatesPage })),
  '/contact': () => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
};
// the page we open on starts downloading at once
const first = PAGES[window.location.pathname.replace(/\/+$/, '') || '/']?.();
const VIEWS = Object.entries(PAGES).map(([path, load]) => {
  const isFirst = path === (window.location.pathname.replace(/\/+$/, '') || '/');
  return { path, Page: lazy(isFirst && first ? () => first : load) };
});

const NotFound = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function AppLayout() {
  const { pathname, hash } = useLocation();
  const [loading, setLoading] = useState(true);
  const lenisRef = useRef<Lenis | null>(null);
  const finishLoading = useCallback(() => setLoading(false), []);

  // Smooth scrolling via Lenis synced with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.stop(); // locked while the intro loader is on screen

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Unlock scrolling once the loader has gone
  useEffect(() => {
    if (!loading) {
      lenisRef.current?.start();
      ScrollTrigger.refresh();
    }
  }, [loading]);

  // Scroll to top or hash element on route change
  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      // the page may still be downloading: look again for a short while
      let tries = 0;
      let timer = 0;
      const look = () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else if (tries++ < 40) timer = window.setTimeout(look, 120);
      };
      timer = window.setTimeout(look, 120);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Seo />
      {loading && <Loader onDone={finishLoading} />}
      <Region id="nav">
        <Navbar />
      </Region>
      <main className="flex-1">
        <Routes>
          {VIEWS.map(({ path, Page }) => (
            <Route
              key={path}
              path={path}
              element={
                // Suspense stays outside Region: saved edits are laid over the page only after it has arrived
                <Suspense fallback={<div className="min-h-screen" />}>
                  <Region id={path}>
                    <Page />
                  </Region>
                </Suspense>
              }
            />
          ))}
          <Route
            path="*"
            element={
              <Suspense fallback={<div className="min-h-screen" />}>
                <NotFound />
              </Suspense>
            }
          />
        </Routes>
      </main>
      <Region id="footer">
        <Footer />
      </Region>
      <WhatsAppFloat />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <SiteEditor>
        <AppLayout />
      </SiteEditor>
    </BrowserRouter>
  );
}

export default App;
