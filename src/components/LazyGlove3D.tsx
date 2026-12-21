import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const Glove3DCanvas = lazy(() => import('./Glove3DCanvas').then((m) => ({ default: m.Glove3DCanvas })));

/** The 3D glove needs a big library, so it is only downloaded when the visitor comes near it. */
export function LazyGlove3D() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const space = <div className="min-h-[22.5rem]" />;
  return (
    <div ref={ref} className="min-h-[22.5rem]">
      {near ? <Suspense fallback={space}><Glove3DCanvas compact /></Suspense> : space}
    </div>
  );
}
