import { ReactNode, RefObject, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ---------- Shared class tokens ---------- */

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300';

export const btnPrimary = `${btnBase} bg-ink text-white hover:bg-brand-600`;
export const btnGreen = `${btnBase} bg-brand-500 text-white hover:bg-brand-600`;
export const btnOutline = `${btnBase} border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-white`;
export const btnOnDark = `${btnBase} border border-white/25 text-white hover:bg-white hover:text-ink`;
export const btnLight = `${btnBase} bg-white text-ink hover:bg-brand-100`;

/* ---------- Scroll reveal for every [data-reveal] element inside ref ---------- */

export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, [ref]);
}

/* ---------- Layout ---------- */

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}

/** Mono, uppercase technical label: "[01] — Label" */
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
      {index && <span>[{index}]</span>}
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
        <img
          src={src}
          alt={alt}
          loading="lazy"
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
          <dt className={`col-span-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] ${dark ? 'text-white/50' : 'text-ink/50'}`}>
            {k}
          </dt>
          <dd className={`col-span-3 text-sm font-semibold ${dark ? 'text-white' : 'text-ink'}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
