import { photoAttrs } from '../data/photos';

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** how wide the photo is on the page, e.g. "(min-width: 1024px) 33vw, 100vw" */
  sizes: string;
  /** visible right after the page opens: load it at once */
  first?: boolean;
};

/** A photo in the size that fits the screen. It is one plain <img>, so the page editor can change it. */
export function Img({ src, alt, className, sizes, first = false }: Props) {
  return (
    <img
      {...photoAttrs(src, sizes, !first)}
      src={src}
      alt={alt}
      className={className}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : undefined}
      decoding="async"
    />
  );
}
