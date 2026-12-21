import { useEffect, useState } from 'react';

/** True once the page is scrolled further than `distance` (CSS length). An invisible marker is watched, so scrolling itself costs nothing. */
export function useScrolledPast(distance: string) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const mark = document.createElement('div');
    mark.setAttribute('aria-hidden', 'true');
    mark.style.cssText = `position:absolute;top:0;left:0;width:1px;height:${distance};pointer-events:none;visibility:hidden`;
    document.body.append(mark);
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting));
    io.observe(mark);
    return () => {
      io.disconnect();
      mark.remove();
    };
  }, [distance]);
  return past;
}
