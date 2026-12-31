import { ReactNode, RefObject, useEffect } from 'react';
import { Img } from './Img';

/* ---------- Shared class tokens ---------- */

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300';

export const btnPrimary = `${btnBase} bg-ink text-white hover:bg-brand-600`;
export const btnGreen = `${btnBase} bg-brand-600 text-white hover:bg-brand-700`;
export const btnOutline = `${btnBase} border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-white`;
export const btnOnDark = `${btnBase} border border-white/25 text-white hover:bg-white hover:text-ink`;
export const btnLight = `${btnBase} bg-white text-ink hover:bg-brand-100`;

/* ---------- Scroll reveal for every [data-reveal] element inside ref ---------- */

export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // the browser tells us when a part comes into view; nothing is measured while scrolling
    const parts = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const running = new Set<Animation>();
    const show = (el: HTMLElement) => {
      io.unobserve(el);
      const a = el.animate(
        [
          { opacity: 0, transform: 'translateY(32px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 800, easing: 'cubic-bezier(.22, 1, .36, 1)' },
      );
      running.add(a);
      a.onfinish = () => running.delete(a);
      el.style.opacity = '';
    };
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting || e.boundingClientRect.top < 0) show(e.target as HTMLElement);
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    for (const el of parts) {
      el.style.opacity = '0';
      io.observe(el);
    }
    return () => {
      io.disconnect();
      running.forEach((a) => a.cancel());
      for (const el of parts) el.style.opacity = '';
    };
  }, [ref]);
}

/* ---------- Layout ---------- */

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}

/** Mono, uppercase technical label: "— Label" */
export function Label({
  index,
  children,
  tone = 'light',
  className = '',
}: {
  index?: string;
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <p
      className={`flex items-center gap-3 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.18em] ${
        tone === 'dark' ? 'text-brand-300' : 'text-brand-600'
      } ${className}`}
    >
      {/* section numbers are not shown; the element stays because the page editor finds its saved changes by position and text */}
      {index && <span style={{ display: 'none' }}>[{index}]</span>}
      <span className={`h-px w-8 ${tone === 'dark' ? 'bg-brand-300/40' : 'bg-brand-600/40'}`} />
      <span>{children}</span>
    </p>
  );
}

interface SectionHeadProps {
  index?: string;
  label?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  tone?: 'light' | 'dark';
  action?: ReactNode;
  className?: string;
}

export function SectionHead({ index, label, title, children, tone = 'light', action, className = '' }: SectionHeadProps) {
  const dark = tone === 'dark';
  return (
    <div className={`grid gap-8 lg:grid-cols-12 lg:items-end ${className}`}>
      <div className="lg:col-span-7">
        {label && (
          <Label index={index} tone={tone}>
            {label}
          </Label>
        )}
        <h2
          className={`mt-5 text-[2.5rem] font-extrabold uppercase leading-[0.92] sm:text-6xl lg:text-[4.75rem] ${
            dark ? 'text-white' : 'text-ink'
          }`}
        >
          {title}
        </h2>
      </div>
      {(children || action) && (
        <div className="lg:col-span-5 lg:pb-2">
          {children && (
            <div className={`text-base leading-relaxed ${dark ? 'text-white/65' : 'text-ink/65'}`}>{children}</div>
          )}
          {action && <div className="mt-6">{action}</div>}
        </div>
      )}
    </div>
  );
}

/* ---------- Missing-data notes (always RED) ---------- */

export function MissingNote({ children, className = '', tone = 'light' }: { children: ReactNode; className?: string; tone?: 'light' | 'dark' }) {
  return (
    <div
      className={`rounded-r-lg border-l-[3px] border-red-500 px-4 py-3 text-sm font-medium leading-relaxed ${
        tone === 'dark' ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function MissingText({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`font-medium text-red-600 ${className}`}>{children}</span>;
}

/* ---------- Photo frame ---------- */

export function Photo({
  src,
  alt,
  caption,
  index,
  aspect = 'aspect-[4/3]',
  className = '',
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  index?: string;
  aspect?: string;
  className?: string;
}) {
  return (
    <figure className={`group overflow-hidden rounded-2xl bg-ink ${className}`}>
      <div className="relative overflow-hidden">
        <Img
          src={src}
          alt={alt}
          sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 92vw"
          className={`${aspect} w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105`}
        />
        {index && (
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[0.625rem] font-semibold text-ink">
            {index}
          </span>
        )}
      </div>
      {caption && (
        <figcaption className="flex items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-white">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/* ---------- Infinite ticker ---------- */

export function Marquee({ items, tone = 'dark' }: { items: string[]; tone?: 'dark' | 'green' | 'light' }) {
  const toneClass =
    tone === 'green' ? 'bg-brand-500 text-ink' : tone === 'light' ? 'bg-white text-ink border-y border-line' : 'bg-ink text-white';
  const row = [...items, ...items];
  const half = items.length;
  return (
    <div className={`overflow-hidden py-5 ${toneClass}`}>
      <div data-mirror-box className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} data-mirror={i < half ? undefined : ''} className="flex items-center gap-10 font-display text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
            {t}
            <span className={`h-2.5 w-2.5 rotate-45 ${tone === 'green' ? 'bg-ink' : 'bg-brand-400'}`} />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Key–value spec table ---------- */

export function SpecList({ rows, tone = 'light' }: { rows: [string, string][]; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <dl className={`divide-y ${dark ? 'divide-white/10 border-y border-white/10' : 'divide-line border-y border-line'}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-5 gap-4 py-3.5">
          <dt className={`col-span-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] ${dark ? 'text-white/65' : 'text-ink/65'}`}>
            {k}
          </dt>
          <dd className={`col-span-3 text-sm font-semibold ${dark ? 'text-white' : 'text-ink'}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
