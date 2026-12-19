import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { loaderRemaining } from './Loader';

type Props = {
  /** where the surgeon's gloved hands are in the frame (0..1 of width / height) */
  target: { x: number; y: number };
  /** frame aspect ratio (w / h) */
  aspect: number;
  alt: string;
};

/**
 * Full-bleed loop of the operating theatre (surgeon, nurses, draped patient), rendered in Blender and played as a
 * small video so the browser decodes it in hardware. A callout arrow points at the surgeon's gloves: it is placed
 * with the same "object-fit: cover" maths as the video, so it stays on the hands at every screen size.
 */
export function OrScene({ target, aspect, alt }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // the arrow draws in right after the intro loader (or at once when there is no loader)
  const [delay] = useState(() => loaderRemaining() + 0.5);
  const [pt, setPt] = useState<{ x: number; y: number; mid: number } | null>(null);

  // map the hands' frame position to screen pixels (cover fit, centred)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const s = Math.max(w / aspect, h);
      const fw = s * aspect;
      const fh = s;
      setPt({ x: (w - fw) / 2 + target.x * fw, y: (h - fh) / 2 + target.y * fh, mid: w / 2 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect, target.x, target.y]);

  // play only after the intro loader, and only while the hero is on screen
  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.muted = true;
    let visible = true;
    let started = false;
    const sync = () => {
      if (started && visible) video.play().catch(() => undefined);
      else video.pause();
    };
    const timer = window.setTimeout(() => {
      started = true;
      sync();
    }, loaderRemaining() * 1000);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(video);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      video.pause();
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <img src="/renders/or/001.webp" alt={alt} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <video
        ref={videoRef}
        src="/renders/or/theatre.mp4"
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Callout: big arrow pointing at the surgeon's gloves */}
      {pt && (
        <div className="or-callout hero-fade pointer-events-none absolute z-10" style={{ left: pt.x, top: pt.y, '--label-x': `${pt.mid - pt.x}px`, '--or-delay': `${delay}s` } as CSSProperties}>
          <span className="or-pulse absolute -left-3 -top-3 block h-6 w-6 rounded-full border-2 border-white" />
          <span className="absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full bg-white shadow-[0_0_0_4px_rgba(3,30,19,0.25)]" />
          {/* phones: short straight arrow, label centred above */}
          <svg className="or-arrow absolute bottom-3 left-1/2 h-16 w-6 -translate-x-1/2 overflow-visible sm:hidden" viewBox="0 0 24 64" fill="none" aria-hidden>
            <path d="M12 2 L12 58" stroke="#07140f" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" className="or-arrow-line" />
            <path d="M12 2 L12 58" stroke="white" strokeWidth="4" strokeLinecap="round" className="or-arrow-line" />
            <path d="M3 48 L12 60 L21 48" stroke="#07140f" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
            <path d="M3 48 L12 60 L21 48" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
          </svg>
          {/* larger screens: sweeping arrow from the label down to the gloves */}
          <svg
            className="or-arrow absolute bottom-2 left-2 hidden h-[clamp(6rem,12vw,13rem)] w-[clamp(4rem,8vw,8.67rem)] overflow-visible sm:block"
            viewBox="0 0 120 180"
            fill="none"
            aria-hidden
          >
            <path d="M118 6 C 70 14, 22 70, 10 170" stroke="#07140f" strokeOpacity="0.45" strokeWidth="10" strokeLinecap="round" className="or-arrow-line" />
            <path d="M118 6 C 70 14, 22 70, 10 170" stroke="white" strokeWidth="5" strokeLinecap="round" className="or-arrow-line" />
            <path d="M-8 146 L 9 174 L 34 152" stroke="#07140f" strokeOpacity="0.45" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
            <path d="M-8 146 L 9 174 L 34 152" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
          </svg>
          <div className="absolute bottom-[5.25rem] left-[var(--label-x)] w-max max-w-[86vw] -translate-x-1/2 rounded-2xl bg-ink px-4 py-3 text-center text-white shadow-2xl sm:bottom-[clamp(5rem,10vw,11rem)] sm:left-[clamp(4.25rem,8.2vw,9rem)] sm:-translate-x-0 sm:-translate-y-1 sm:px-5 sm:py-4 sm:text-left">
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-brand-400">[ Our product ]</p>
            <p className="font-wide mt-1 text-[clamp(0.8rem,1.15vw,1.4rem)] font-extrabold uppercase leading-tight">
              Carisafe
              <br />
              Sterile Latex
              <br />
              Surgical Gloves
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
