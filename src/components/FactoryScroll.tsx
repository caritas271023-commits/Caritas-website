import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import type { Plant } from './plantScene';

gsap.registerPlugin(ScrollTrigger);

const TITLES = [
  { big: '100 Million', small: 'gloves a year' },
  { big: 'We make', small: 'surgical & examination gloves' },
  { big: 'Caritas', small: 'Safety Products' },
];

/**
 * Our real plant (Untva, Kadi) in 3D, built in Blender from the drone photos. Scrolling flies the camera around it (GSAP),
 * the browser draws it live (WebGL). The 3D files are only downloaded when the visitor comes near.
 * A still picture stays in place while it loads, and on devices without WebGL.
 */
export function FactoryScroll() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current!;
    const canvas = canvasRef.current!;
    const stop = new AbortController();
    const cam = { t: 0 };
    let plant: Plant | undefined;

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
        import('./plantScene')
          .then((m) => m.createPlant(canvas, stop.signal))
          .then((p) => {
            if (stop.signal.aborted) return p.dispose();
            plant = p;
            p.set(cam.t);
            requestAnimationFrame(() => requestAnimationFrame(() => !stop.signal.aborted && setReady(true)));
          })
          .catch(() => undefined); // the still picture stays
      },
      { rootMargin: '150% 0px' },
    );
    io.observe(section);
    const ro = new ResizeObserver(() => plant?.resize());
    ro.observe(canvas);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      // the flight ends at 92 % so the company name holds before the footer arrives
      tl.to(cam, { t: 1, duration: 0.92, onUpdate: () => plant?.set(cam.t) }, 0).to({}, { duration: 0.08 }, 0.92);
      gsap.utils.toArray<HTMLElement>('[data-title]').forEach((el, i) => {
        const at = [0.05, 0.38, 0.74][i];
        tl.fromTo(el, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' }, at);
        if (i < 2) tl.to(el, { autoAlpha: 0, y: -50, duration: 0.05, ease: 'power2.in' }, at + 0.22);
      });
    }, section);

    return () => {
      stop.abort();
      io.disconnect();
      ro.disconnect();
      ctx.revert();
      plant?.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[460vh] bg-ink" aria-label="Our plant in Untva, Kadi">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-ink/50 to-transparent" />
        <p className="absolute left-5 top-24 z-10 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-white/80 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)] sm:left-10">
          [ Our Plant ] — Untva, Kadi, Mehsana · Gujarat
        </p>
        <div className="sr-only">
          <p>100 million gloves a year.</p>
          <p>We make sterile latex surgical gloves and latex examination gloves.</p>
          <p>Caritas Safety Products Private Limited.</p>
        </div>
        <div data-no-edit aria-hidden="true" className="pointer-events-none absolute inset-0">
          {near && (
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet="/plant3d/still-tall.webp" />
              <img src="/plant3d/still.webp" alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? 'opacity-0' : ''}`} />
            </picture>
          )}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/50 to-transparent" />
          {TITLES.map((t) => (
            <div key={t.big} data-title className="invisible absolute inset-x-5 bottom-[12svh] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.55)] sm:inset-x-10">
              <span className="block font-display text-[clamp(2.75rem,9.5vw,8.5rem)] font-extrabold uppercase leading-[0.9]">{t.big}</span>
              <span className="mt-2 block font-display text-[clamp(1.35rem,3.4vw,3rem)] font-bold uppercase leading-[1.05]">{t.small}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
