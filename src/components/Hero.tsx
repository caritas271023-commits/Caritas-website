import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';
import { Img } from './Img';
import { loaderRemaining } from './Loader';
import { btnOutline, btnPrimary, Container } from './ui';

const small = 'font-mono text-[0.6875rem] font-medium uppercase leading-relaxed tracking-[0.1em]';

/**
 * First screen of the home page: white, black letters, and our gloved hand coming up from behind the black strip below.
 * Wide screens ("side", see index.css) have the text left and right of the hand; phones and upright tablets have it above.
 * --u is 1% of the page width, smaller on low screens, so the letters and the hand always fit together.
 */
export function Hero() {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: Math.max(0, loaderRemaining() - 0.45) })
        .from('.hero-figure', { yPercent: 100, duration: 1.5, ease: 'power3.out' }, 0)
        .from('.hero-line', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.1 }, 0.2)
        .from('.hero-fade', { y: 14, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07 }, 0.55);

      // the hand only ever moves down: its lower edge must stay behind the strip
      gsap.to('.hero-sink', {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, root);

    // the hand follows the mouse a little
    const hand = root.querySelector('.hero-figure-inner');
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const toX = gsap.quickTo(hand, 'x', { duration: 1.2, ease: 'power3.out' });
    const toY = gsap.quickTo(hand, 'y', { duration: 1.2, ease: 'power3.out' });
    const onMove = (e: MouseEvent) => {
      toX((e.clientX / window.innerWidth - 0.5) * 16);
      toY((e.clientY / window.innerHeight) * 10);
    };
    if (mouse) window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={ref}
      className="hero relative flex min-h-[calc(100svh-4.25rem)] flex-col overflow-hidden bg-white text-ink [--hand:min(33vw,34rem,58svh)] [--u:min(1vw,0.9rem,1.78svh)] sm:min-h-[calc(100svh-4.5rem)] side:h-[calc(100svh-4.5rem)] side:min-h-[32rem]"
    >
      <Container className="relative flex flex-1 flex-col">
        <div className="relative z-10 pt-24 sm:pt-28 side:absolute side:inset-x-12 side:bottom-[6.5svh] side:grid side:grid-cols-[1fr_min(22rem,calc(var(--u)*24.5))] side:items-end side:gap-y-[2.4svh] side:pt-0">
          <p className={`hero-fade ${small} side:col-start-1 side:row-start-1`}>Carisafe Surgical &amp; Examination Gloves</p>
          <h1 className="mt-3 text-[min(15vw,7rem,17svh)] font-[580] leading-[0.93] tracking-[-0.05em] side:col-start-1 side:row-start-2 side:mt-0 side:text-[calc(var(--u)*6.6)]">
            {/* each line slides up out of its own box; the extra room below is for the letter p */}
            <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
              <span className="hero-line block will-change-transform">Safe hands.</span>
            </span>{' '}
            <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
              <span className="hero-line block will-change-transform">Safe patients.</span>
            </span>
          </h1>
          <div className="mt-6 max-w-2xl side:col-start-2 side:row-start-2 side:mt-0 side:max-w-none">
            <p className="hero-fade text-pretty text-base leading-relaxed text-ink/70 sm:text-lg side:text-[clamp(0.9375rem,calc(var(--u)*1.2),1.0625rem)]">
              We make surgical and examination gloves at our own plant in India. Every batch is checked, so doctors and nurses can work with confidence.
            </p>
            <div className="hero-fade mt-6 flex gap-2.5">
              <Link to="/products" className={`${btnPrimary} whitespace-nowrap max-sm:flex-1 max-sm:px-2.5`}>
                See Our Products
                <ArrowRight className="hidden h-4 w-4 min-[380px]:block" />
              </Link>
              {/* bigger screens have this button in the menu */}
              <Link to="/contact#enquiry-form" className={`${btnOutline} whitespace-nowrap max-sm:flex-1 max-sm:px-2.5 sm:hidden`}>
                Request a Quote
              </Link>
            </div>
          </div>
          <Link
            to="/certificates"
            className={`hero-fade ${small} mt-7 hidden w-fit items-center gap-2.5 underline-offset-4 hover:underline sm:flex side:col-start-2 side:row-start-1 side:mt-0`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            ISO 13485 · BIS · CDSCO
          </Link>
          {/* phones: bigger screens show it at the top right */}
          <Img src="/images/make-in-india.webp" alt="Make in India" sizes="9rem" className="hero-fade mt-7 h-auto w-36 sm:hidden" />
        </div>

        <div className={`${small} absolute inset-x-8 bottom-7 z-10 hidden justify-between text-ink/65 sm:flex lg:inset-x-12 side:bottom-auto side:top-[max(6.5rem,17svh)]`}>
          <div className="hero-fade">
            <p>Powdered &amp; Powder-Free</p>
            <p>Sizes 6.0 – 8.0</p>
          </div>
          <div className="hero-fade text-right">
            <Img src="/images/make-in-india.webp" alt="Make in India" sizes="14rem" className="mb-3 ml-auto h-auto w-44 lg:w-52" />
            <p>Manufacturing since {COMPANY_INFO.commencementDate}</p>
          </div>
        </div>

        <div className="relative mt-8 min-h-[19rem] flex-1 side:absolute side:-bottom-0.5 side:left-[calc(53.5%-var(--hand)/2)] side:mt-0 side:aspect-[1140/1408] side:min-h-0 side:w-[var(--hand)]">
          <div className="hero-figure absolute inset-0 will-change-transform">
            <div className="hero-sink absolute inset-0 will-change-transform">
              <div className="hero-figure-inner absolute inset-0 will-change-transform">
                {/* `sizes` is the same in server/seo-files.mjs. On a normal computer screen it asks for a copy about three times larger than shown: the folds of the glove look sharper */}
                <Img
                  first
                  src="/renders/hero-hand.webp"
                  alt="Raised hand in a white latex glove"
                  sizes="(min-width: 1024px) and (min-aspect-ratio: 1/1) and (min-resolution: 1.5dppx) 42vw, (min-width: 1024px) and (min-aspect-ratio: 1/1) 75vw, 80vw"
                  className="absolute inset-0 h-full w-full object-contain object-bottom"
                  photoClass="absolute inset-0 h-full w-full rounded-t-3xl object-cover side:left-[13%] side:w-[87%]"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
