import { ReactNode, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Img } from './Img';
import { ImagePlaceholder } from './ImagePlaceholder';

interface PageBannerProps {
  title: string;
  subtitle: ReactNode;
  breadcrumb: string;
  index?: string;
  imageUrl?: string;
  imageAlt?: string;
  placeholderLabel?: string;
  /** render on a green studio backdrop (for transparent 3D renders) */
  render?: boolean;
}

export function PageBanner({ title, subtitle, breadcrumb, index = '00', imageUrl, imageAlt, placeholderLabel, render }: PageBannerProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.pb-line', { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.08, delay: 0.1 });
      gsap.from('.pb-fade', { y: 20, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.35, stagger: 0.08 });
      gsap.from('.pb-rise', { y: 20, duration: 0.9, ease: 'power3.out', delay: 0.35 }); // the photo shows at once, without a fade
    }, ref);
    return () => ctx.revert();
  }, []);

  const words = title.split(' ');

  return (
    <section ref={ref} className="bg-grid relative border-b border-line pt-28 sm:pt-32">
      <div className="mx-auto max-w-[90rem] px-5 pb-12 sm:px-8 lg:px-12 lg:pb-16">
        <div className="pb-fade flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 pb-4 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-ink/65">
          <span>
            <Link to="/" className="hover:text-ink">
              Home
            </Link>{' '}
            / <span className="text-brand-600">{breadcrumb}</span>
          </span>
          <span>[{index}] — Caritas Safety Products</span>
        </div>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <h1 data-edit-whole="word" className="text-[clamp(2.1rem,10.5vw,4.5rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-ink lg:text-[min(6.5rem,5.3vw)]">
              {words.map((w, i) => (
                <span key={i} className="mr-[0.18em] inline-block overflow-hidden pb-[0.04em] align-bottom">
                  <span className="pb-line inline-block">{w}</span>
                </span>
              ))}
            </h1>
            <div className="pb-fade mt-8 max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg">{subtitle}</div>
          </div>

          <div className="pb-rise lg:col-span-5">
            {imageUrl ? (
              <div
                className={`overflow-hidden rounded-2xl ${
                  render ? 'hero-field relative flex aspect-[4/3] items-end justify-center' : 'bg-ink'
                }`}
              >
                <Img
                  first
                  sizes="(min-width: 1024px) 40vw, 92vw"
                  src={imageUrl}
                  alt={imageAlt || title}
                  className={render ? 'relative h-[92%] w-auto object-contain drop-shadow-2xl' : 'aspect-[4/3] w-full object-cover'}
                  photoClass={render ? 'absolute inset-0 h-full w-full object-cover' : undefined}
                />
              </div>
            ) : (
              <ImagePlaceholder
                label={placeholderLabel || `Yaha ${title} banner ki image aani chahiye`}
                aspectClass="aspect-[4/3]"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
