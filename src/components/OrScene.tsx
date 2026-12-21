import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { loaderRemaining } from './Loader';

type View = {
  still: string;
  film: string;
  width: number;
  height: number;
  /** where the surgeon's gloved hands are in the frame (0..1 of width / height) */
  gloves: { x: number; y: number };
  /** which part stays in view when the sides are cut off (0 = left, 0.5 = middle, 1 = right) */
  focusX: number;
};
type Props = {
  /** landscape screens */
  wide: View;
  /** upright screens: tablets and phones */
  tall: View;
  alt: string;
};

const UPRIGHT = '(max-aspect-ratio: 1/1)';

/**
 * Full-bleed loop of the operating theatre (surgeon, nurses, draped patient), rendered in Blender and played as a
 * small video so the browser decodes it in hardware. Upright screens get their own framing of the scene.
 * A callout arrow points at the surgeon's gloves: it is placed with the same "object-fit: cover" maths as the video, so it stays on the hands at every screen size.
 */
export function OrScene({ wide, tall, alt }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // the arrow draws in right after the intro loader (or at once when there is no loader)
  const [delay] = useState(() => loaderRemaining() + 0.5);
  const [pt, setPt] = useState<{ x: number; y: number; mid: number } | null>(null);

  const [upright, setUpright] = useState(() => window.matchMedia(UPRIGHT).matches);
  useEffect(() => {
    const mq = window.matchMedia(UPRIGHT);
    const change = () => setUpright(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  const view = upright ? tall : wide;
  const aspect = view.width / view.height;
  const target = view.gloves;
  const focusX = view.focusX;
  const fit: CSSProperties = { objectPosition: `${focusX * 100}% 50%` };

  // map the hands' frame position to screen pixels (cover fit)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const s = Math.max(w / aspect, h);
      const fw = s * aspect;
      const fh = s;
      setPt({ x: (w - fw) * focusX + target.x * fw, y: (h - fh) / 2 + target.y * fh, mid: w / 2 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect, target.x, target.y, focusX]);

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
  }, [view.film]);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <img src={wide.still} alt={alt} width={wide.width} height={wide.height} className="absolute inset-0 h-full w-full object-cover" style={fit} fetchPriority="high" />
      <video
        ref={videoRef}
        src={view.film}
        poster={view.still}
        width={view.width}
        height={view.height}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
        style={fit}
      />

      {/* Callout: big arrow pointing at the surgeon's gloves */}
      <div className={`or-callout hero-fade pointer-events-none absolute z-10 ${pt ? '' : 'invisible'}`} style={{ left: pt?.x, top: pt?.y, '--label-x': `${pt ? pt.mid - pt.x : 0}px`, '--or-delay': `${delay}s` } as CSSProperties}>
        <span className="or-pulse absolute -left-3 -top-3 block h-6 w-6 rounded-full border-2 border-white" />
        <span className="absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full bg-white shadow-[0_0_0_4px_rgba(3,30,19,0.25)]" />
        {upright ? (
          // tablets and phones: the label stands on the drape under the hands, so it covers nobody
          <svg className="or-arrow !origin-bottom absolute left-1/2 top-3 h-16 w-6 -translate-x-1/2 overflow-visible" viewBox="0 0 24 64" fill="none" aria-hidden>
            <path d="M12 62 L12 6" stroke="#07140f" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" className="or-arrow-line" />
            <path d="M12 62 L12 6" stroke="white" strokeWidth="4" strokeLinecap="round" className="or-arrow-line" />
            <path d="M3 16 L12 4 L21 16" stroke="#07140f" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
            <path d="M3 16 L12 4 L21 16" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
          </svg>
        ) : (
          // wide screens: the label sits between two faces, the arrow sweeps down to the gloves
          <svg className="or-arrow absolute bottom-2 left-2 h-[15vw] w-[8vw] overflow-visible" viewBox="0 0 96 180" preserveAspectRatio="xMinYMax meet" fill="none" aria-hidden>
            <path d="M92 0 C 92 70, 58 128, 10 170" stroke="#07140f" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" className="or-arrow-line" />
            <path d="M92 0 C 92 70, 58 128, 10 170" stroke="white" strokeWidth="4.5" strokeLinecap="round" className="or-arrow-line" />
            <path d="M14 142 L 8 172 L 39 170" stroke="#07140f" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
            <path d="M14 142 L 8 172 L 39 170" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="or-arrow-head" />
          </svg>
        )}
        <div
          className={`absolute w-max max-w-[86vw] rounded-2xl bg-ink text-white shadow-2xl ${
            upright ? 'left-[var(--label-x)] top-[5.25rem] -translate-x-1/2 px-4 py-3 text-center' : 'bottom-[15vw] left-[2vw] px-[clamp(0.75rem,1.4vw,1.5rem)] py-[clamp(0.6rem,1.1vw,1.2rem)] text-left'
          }`}
        >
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
    </div>
  );
}
