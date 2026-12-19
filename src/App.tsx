import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { Loader } from './components/Loader';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';
import { Region, SiteEditor } from './editor/SiteEditor';
import { QualityPage } from './pages/QualityPage';
import { ContactPage } from './pages/ContactPage';

gsap.registerPlugin(ScrollTrigger);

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
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      {loading && <Loader onDone={finishLoading} />}
      <Region id="nav">
        <Navbar />
      </Region>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Region id="/"><HomePage /></Region>} />
          <Route path="/about" element={<Region id="/about"><AboutPage /></Region>} />
          <Route path="/products" element={<Region id="/products"><ProductsPage /></Region>} />
          <Route path="/quality" element={<Region id="/quality"><QualityPage /></Region>} />
          <Route path="/contact" element={<Region id="/contact"><ContactPage /></Region>} />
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
