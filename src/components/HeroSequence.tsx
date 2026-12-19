import { useEffect, useRef } from 'react';

type Props = {
  /** number of frames in /renders/gloving/001.webp … NNN.webp */
  frames: number;
  fps?: number;
  className?: string;
  alt: string;
};

const src = (i: number) => `/renders/gloving/${String(i).padStart(3, '0')}.webp`;

/**
 * Blender-rendered loop of the gloved surgeon gently turning his hands so the palms show,
 * played as a transparent image sequence on a canvas. Loops forever, pauses when off-screen.
 * The first frame is a normal <img> so the hero paints instantly.
 */
export function HeroSequence({ frames, fps = 24, className = '', alt }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let raf = 0;
    let visible = true;
    let running = false;
    let last = -1;
    let t0 = 0;
    const images: HTMLImageElement[] = [];
    const loads: Promise<void>[] = [];
    for (let i = 1; i <= frames; i++) {
      const im = new Image();
      im.decoding = 'async';
      im.src = src(i);
      images.push(im);
      loads.push(im.decode().catch(() => undefined));
    }

    const draw = (i: number) => {
      const im = images[i];
      if (!im.complete || !im.naturalWidth) return;
      if (canvas.width !== im.naturalWidth) {
        canvas.width = im.naturalWidth;
        canvas.height = im.naturalHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(im, 0, 0);
    };

    const tick = (now: number) => {
      const f = Math.floor(((now - t0) / 1000) * fps) % frames;
      if (f !== last) {
        draw(f);
        last = f;
      }
      if (visible) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const start = () => {
      if (running || cancelled) return;
      running = true;
      t0 = performance.now() - (last < 0 ? 0 : (last / fps) * 1000);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && ready) start();
    });
    io.observe(canvas);

    let ready = false;
    Promise.all(loads).then(() => {
      if (cancelled) return;
      ready = true;
      draw(0);
      canvas.style.opacity = '1';
      if (imgRef.current) imgRef.current.style.opacity = '0';
      if (visible) start();
    });

    return () => {
      cancelled = true;
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [frames, fps]);

  return (
    <div className={`relative aspect-[1000/971] ${className}`}>
      <img ref={imgRef} src={src(1)} alt={alt} className="absolute inset-0 h-full w-full object-contain" fetchPriority="high" />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full opacity-0" />
    </div>
  );
}
