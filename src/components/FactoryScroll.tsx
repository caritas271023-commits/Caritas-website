import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

gsap.registerPlugin(ScrollTrigger);

const FRAMES = 150;
// small screens get a lighter 960px set; desktop gets the sharp 1600px set
const src = (i: number) =>
  `/renders/${typeof window !== 'undefined' && window.innerWidth < 800 ? 'plant-sm' : 'plant'}/${String(i).padStart(3, '0')}.webp`;

/**
 * Pinned, scroll-scrubbed film of our real plant (Untva, Kadi): the drone photo lifted into 3D in Blender,
 * the camera arcs around it while 3D titles rise out of the yard through smoke —
 * "100 Million gloves a year" → "We make surgical & examination gloves" → "Caritas Safety Products".
 * Frames are decoded to ImageBitmaps up-front so scrubbing only blits — no layout, no filters.
 */
export function FactoryScroll() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!section || !canvas || !ctx) return;

    const frames: (ImageBitmap | HTMLImageElement | undefined)[] = new Array(FRAMES);
    let current = 0;
    let drawn = -1;
    let started = false;
    let cancelled = false;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        drawn = -1;
      }
    };

    const draw = (i: number) => {
      // fall back to the nearest frame that is ready
      let f = frames[i];
      for (let d = 1; !f && d < FRAMES; d++) f = frames[i - d] || frames[i + d];
      if (!f || i === drawn) return;
      const fw = 'naturalWidth' in f ? f.naturalWidth : f.width;
      const fh = 'naturalHeight' in f ? f.naturalHeight : f.height;
      // landscape: cover. portrait phones: zoom so the titles (centre ~half of the frame) stay fully in view
      const portrait = canvas.height > canvas.width;
      const s = portrait ? Math.min(Math.max(canvas.width / fw, canvas.height / fh), (canvas.width / fw) * 1.9) : Math.max(canvas.width / fw, canvas.height / fh);
      if (portrait) {
        ctx.fillStyle = '#07140f';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      const dw = fw * s;
      const dh = fh * s;
      ctx.drawImage(f, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      if (frames[i]) drawn = i;
    };

    const load = () => {
      if (started) return;
      started = true;
      // first frame first, then the rest in order
      for (let i = 0; i < FRAMES; i++) {
        const im = new Image();
        im.src = src(i + 1);
        im.decode()
          .then((): Promise<ImageBitmap | HTMLImageElement> | HTMLImageElement => ('createImageBitmap' in window ? createImageBitmap(im) : im))
          .then((bmp) => {
            if (cancelled) return;
            frames[i] = bmp;
            if (Math.abs(i - current) < 3 || drawn < 0) {
              drawn = -1;
              draw(current);
            }
          })
          .catch(() => undefined);
      }
    };
    const io = new IntersectionObserver((e) => e[0].isIntersecting && load(), { rootMargin: '200% 0px' });
    io.observe(section);

    size();
    const onResize = () => {
      size();
      draw(current);
    };
    window.addEventListener('resize', onResize);

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        // reach the last frame at 85% so the company name holds on screen before the footer arrives
        const f = Math.min(FRAMES - 1, Math.round(Math.min(1, self.progress / 0.85) * (FRAMES - 1)));
        if (f !== current) {
          current = f;
          draw(f);
        }
      },
    });

    return () => {
      cancelled = true;
      io.disconnect();
      st.kill();
      window.removeEventListener('resize', onResize);
      frames.forEach((f) => f && 'close' in f && f.close());
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[460vh] bg-ink" aria-label="Our plant in Untva, Kadi">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/50 to-transparent" />
        <p className="absolute left-5 top-24 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-white/80 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)] sm:left-10">
          [ Our Plant ] — Untva, Kadi, Mehsana · Gujarat
        </p>
        <div className="sr-only">
          <p>100 million gloves a year.</p>
          <p>We make sterile latex surgical gloves and latex examination gloves.</p>
          <p>Caritas Safety Products Private Limited.</p>
        </div>
      </div>
    </section>
  );
}
