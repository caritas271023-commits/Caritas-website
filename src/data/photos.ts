import photos from 'virtual:photo-sizes';

/** width, height and smaller copies of a photo from /public (nothing for photos the build has not seen yet) */
export function photoAttrs(src: string, sizes: string, lazy: boolean): { width?: number; height?: number; srcSet?: string; sizes?: string } {
  const p = photos[src];
  if (!p) return {};
  return {
    width: p.w,
    height: p.h,
    // "auto": the browser uses the real width on the page (lazy photos only), older browsers use the list after it
    ...(p.set && { srcSet: p.set, sizes: lazy ? `auto, ${sizes}` : sizes }),
  };
}
