import { useEffect, useRef, useState } from 'react';

type Props = {
  /** folder in /public with film.mp4 (wide screens) and film-sm.mp4 (phones) */
  dir: string;
  /** the same shape as the photo */
  className: string;
};

/** the box is 4:3 on phones (the same limit as the "sm:" classes): their film is cut to that shape */
const SMALL = '(max-width: 639px)';

/**
 * A silent, repeating film over the photo of the same box. It loads only when the visitor comes near, plays only while
 * it is on screen, and fades in when it really runs: until then (or with "reduce motion") the photo stays visible.
 */
export function BoxFilm({ dir, className }: Props) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.muted = true; // React does not write the attribute; without it phones refuse to play by themselves
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        video.src = `${dir}/${window.matchMedia(SMALL).matches ? 'film-sm' : 'film'}.mp4`;
      },
      { rootMargin: '25% 0px' },
    );
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && video.src) video.play().catch(() => undefined);
      else video.pause();
    }, { threshold: 0.15 });
    // the film may arrive after the box is already on screen
    const ready = () => {
      seen.unobserve(video);
      seen.observe(video);
    };
    video.addEventListener('loadeddata', ready);
    near.observe(video);
    seen.observe(video);
    return () => {
      near.disconnect();
      seen.disconnect();
      video.removeEventListener('loadeddata', ready);
      video.pause();
    };
  }, [dir]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      tabIndex={-1}
      data-no-edit
      data-over-photo
      onPlaying={() => setOn(true)}
      className={`pointer-events-none absolute inset-x-0 top-0 w-full object-cover transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
