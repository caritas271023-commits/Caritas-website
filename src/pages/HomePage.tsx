import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Building2,
  Check,
  Droplets,
  Flame,
  FlaskConical,
  HeartPulse,
  Layers,
  Microscope,
  Quote,
  ScanEye,
  ShieldCheck,
  Stethoscope,
  Truck,
} from 'lucide-react';
import { loaderRemaining } from '../components/Loader';
import { Img } from '../components/Img';
import { OrScene } from '../components/OrScene';
import { BoxFilm } from '../components/BoxFilm';
import { FactoryScroll } from '../components/FactoryScroll';

import { Container, Label, Marquee, MissingNote, SectionHead, btnOutline, btnPrimary, useReveal } from '../components/ui';
import {
  CERTIFICATIONS,
  COMPANY_INFO,
  PRODUCT_CATEGORIES,
  WHAT_SETS_US_APART,
  WHO_WE_SERVE,
  WHY_CHOOSE_US,
} from '../data/siteData';

const HERO_PRODUCT = 'Carisafe';

// operating theatre film (blender/or2.py); `gloves` comes from points.json and tells the arrow where to point
const THEATRE = {
  wide: { still: '/renders/theatre/wide.webp?v=2', film: '/renders/theatre/wide.mp4?v=2', width: 1600, height: 900, gloves: { x: 0.543, y: 0.53 }, focusX: 0.58 },
  tall: { still: '/renders/theatre/tall.webp?v=2', film: '/renders/theatre/tall.mp4?v=2', width: 1080, height: 1440, gloves: { x: 0.56, y: 0.516 }, focusX: 0.5 },
};

const PROCESS = [
  { step: '01', label: 'Raw Material', icon: Layers, note: 'Latex & chemicals checked on arrival' },
  { step: '02', label: 'Compounding', icon: FlaskConical, note: 'In-house, to a controlled recipe' },
  { step: '03', label: 'Dipping', icon: Droplets, note: 'Production Line & Auto Stripping' },
  { step: '04', label: 'Curing', icon: Flame, note: 'Vulcanizing & Tumbling Area' },
  { step: '05', label: 'Quality Inspection', icon: ScanEye, note: 'Auto Quality Check Machine' },
  { step: '06', label: 'Sterilization', icon: ShieldCheck, note: 'Final Stage Sterility (ETO)' },
  { step: '07', label: 'Packaging', icon: Box, note: 'Auto & Outer Walleting' },
];

const SECTOR_ICONS = [Building2, Stethoscope, Microscope, HeartPulse, Truck];

const SPEC_NUMBERS = [
  { value: '8', unit: 'sizes', label: 'From 5.5 to 9.0, anatomic fit' },
  { value: '0.19', unit: 'mm', label: 'Finger thickness' },
  { value: '27', unit: 'MPa', label: 'Tensile strength (min.)' },
  { value: '900', unit: '%', label: 'Ultimate elongation (min.)' },
  { value: '0.65', unit: 'AQL', label: 'Freedom from holes' },
  { value: '4', unit: 'yrs', label: 'Shelf life' },
];

export function HomePage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  useReveal(pageRef);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const delay = Math.max(0, loaderRemaining() - 0.45);

      // Hero intro
      const intro = gsap.timeline({ delay });
      intro
        .from('.hero-figure', { scale: 1.12, yPercent: 6, duration: 1.6, ease: 'power3.out' }, 0)
        .from('.hero-char', { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: 0.045 }, 0.15)
        .from('.hero-fade', { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.55);

      // Hero parallax on scroll
      gsap.to('.hero-figure', {
        yPercent: 12,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.hero-title', {
        yPercent: -60,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });

    }, pageRef);

    // the parts further down are prepared when the browser has a free moment
    const later = () => ctx.add(() => {
      // Process line
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.process-list', start: 'top 78%', once: true } });
      tl.fromTo('.process-line-h', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power1.inOut' }, 0)
        .fromTo('.process-line-v', { scaleY: 0 }, { scaleY: 1, duration: 1.6, ease: 'power1.inOut' }, 0)
        .from('.process-dot', { scale: 0.3, opacity: 0, duration: 0.55, stagger: 0.2, ease: 'back.out(2.2)', clearProps: 'transform,opacity' }, 0)
        .from('.process-text', { y: 14, opacity: 0, duration: 0.5, stagger: 0.2, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.12);

      // Spec counters
      gsap.from('.spec-num', {
        yPercent: 100,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.spec-grid', start: 'top 82%', once: true },
      });
    });
    const idle = 'requestIdleCallback' in window ? window.requestIdleCallback(later, { timeout: 2000 }) : 0;
    const timer = idle ? 0 : window.setTimeout(later, 600);

    // Subtle mouse parallax on the hero figure
    const fig = pageRef.current?.querySelector<HTMLElement>('.hero-figure-inner');
    const toX = fig && gsap.quickTo(fig, 'x', { duration: 1.2, ease: 'power3.out' });
    const toY = fig && gsap.quickTo(fig, 'y', { duration: 1.2, ease: 'power3.out' });
    const onMove = (e: MouseEvent) => {
      toX?.((e.clientX / window.innerWidth - 0.5) * 18);
      toY?.((e.clientY / window.innerHeight - 0.5) * 10);
    };
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, []);

  const homeCertifications = CERTIFICATIONS.filter((c) => ['iso-13485', 'bis', 'md5'].includes(c.id));

  const keyNumbers = [
    { value: '2025', label: 'Manufacturing Since', note: `Commercial manufacturing started in ${COMPANY_INFO.commencementDate}.`, missing: false },
    {
      value: '100M+',
      label: 'Gloves Per Year',
      note: 'Annual production capacity of 100 million latex gloves from our automated plant.',
      missing: false,
    },
    {
      value: 'XXX+',
      label: 'Number of Customers',
      note: 'Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha Total Customers count aayega',
      missing: true,
    },
  ];

  const feedbackPlaceholder = [
    { client: 'Yaha Client Name 1 aayega', city: 'Yaha City / Hospital Name aayega' },
    { client: 'Yaha Client Name 2 aayega', city: 'Yaha City / Distributor Name aayega' },
    { client: 'Yaha Client Name 3 aayega', city: 'Yaha City / Clinic Name aayega' },
  ];

  return (
    <div ref={pageRef}>
      {/* ================= HERO ================= */}
      <section className="hero relative bg-[#cfe2df] h-[100svh] min-h-[38rem] max-h-[75rem] overflow-hidden">
        {/* Operating theatre (Blender loop): surgeon in Carisafe gloves, nurses, draped patient */}
        <div className="hero-figure absolute inset-0 will-change-transform">
          <div className="hero-figure-inner absolute -inset-[3%] will-change-transform">
            <OrScene
              {...THEATRE}
              alt="Surgeon operating on a patient wearing Carisafe sterile latex surgical gloves, with two scrub nurses"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#eaf3f1]/85 via-[#eaf3f1]/45 to-transparent" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#cfe2df]/80 to-transparent" />

        {/* Product name */}
        <div className="hero-title pointer-events-none absolute inset-x-0 bottom-20 px-3 text-center text-ink sm:bottom-[3.75rem]">
          <p className="hero-fade font-wide text-[clamp(0.9rem,1.9vw,2rem)] font-extrabold uppercase tracking-[-0.02em]">
            Sterile Latex Surgical Gloves
          </p>
          <h1 data-edit-whole="char" className="font-wide mt-2 overflow-hidden whitespace-nowrap text-[15.2vw] font-black uppercase leading-[0.82] tracking-[-0.055em]">
            {HERO_PRODUCT.split('').map((ch, i) => (
              <span key={i} className="hero-char inline-block">
                {ch}
              </span>
            ))}
          </h1>
          <p className="sr-only">{COMPANY_INFO.tagline}</p>
        </div>

        {/* Vertical tab (certifications) */}
        <Link
          to="/certificates"
          className="hero-fade absolute right-0 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-6 bg-white px-3 py-5 text-ink shadow-xl transition-colors hover:bg-ink hover:text-white sm:flex"
        >
          <ShieldCheck className="h-5 w-5" />
          <span className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.2em] [writing-mode:vertical-rl] rotate-180">
            ISO 13485 · BIS · CDSCO
          </span>
        </Link>

        {/* Bottom info row */}
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-12">
          <div className="mx-auto grid max-w-[90rem] grid-cols-1 gap-2 sm:pr-36 lg:pr-0 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink sm:grid-cols-3">
            <p className="hero-fade">Made in Mehsana, Gujarat — India</p>
            <p className="hero-fade hidden text-center sm:block">Powdered &amp; Powder-Free · Sizes 5.5 – 9.0</p>
            <p className="hero-fade hidden text-right sm:block">Manufacturing since {COMPANY_INFO.commencementDate}</p>
          </div>
        </div>
      </section>

      <Marquee
        tone="dark"
        items={['Sterile Latex Surgical Gloves', 'Powdered & Powder-Free', 'Latex Examination Gloves', 'ISO 13485:2016', 'BIS IS 13422:2024', 'CDSCO MD-5', 'Made in India']}
      />

      {/* ================= ABOUT INTRO ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="01" label="About Us" title={COMPANY_INFO.tagline}>
              <p className="font-semibold text-ink">{COMPANY_INFO.name}</p>
              <p className="mt-3">{COMPANY_INFO.brochureIntro}</p>
              <Link to="/about" aria-label={`Read More about ${COMPANY_INFO.shortName} Products`} className={`${btnPrimary} mt-7`}>
                Read More
                <ArrowRight className="h-4 w-4" />
              </Link>
            </SectionHead>
          </div>

          <div data-reveal className="relative isolate mt-16 overflow-hidden rounded-3xl bg-ink">
            <Img
              sizes="(min-width: 1440px) 84rem, 94vw"
              src="/images/cover-page-photo.jpeg"
              alt="Caritas Safety Products manufacturing plant, Untva, Mehsana"
              className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]"
            />
            <div className="pointer-events-none absolute inset-0 z-[1] hidden bg-gradient-to-t from-ink/80 via-ink/10 to-transparent lg:block" />
            {/* phones and tablets: the facts stand under the film, not on it */}
            <dl className="relative z-[1] grid grid-cols-2 gap-px bg-white/10 text-white lg:absolute lg:inset-x-0 lg:bottom-0 lg:grid-cols-4 lg:backdrop-blur-md">
              {[
                ['Incorporated', COMPANY_INFO.incorporationDate],
                ['Manufacturing Since', COMPANY_INFO.commencementDate],
                ['Brands', 'Carisafe · Onsafe'],
                ['Plant', 'Untva, Mehsana (Gujarat)'],
              ].map(([k, v]) => (
                <div key={k} className="bg-ink/40 px-5 py-4 sm:px-7 sm:py-5">
                  <dt className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-brand-300">{k}</dt>
                  <dd className="mt-1 text-sm font-semibold sm:text-base">{v}</dd>
                </div>
              ))}
            </dl>
            {/* drone film of the plant, made in Blender; last in the box because the page editor counts positions */}
            <BoxFilm dir="/renders/drone" className="aspect-[4/3] sm:aspect-[21/9]" />
          </div>
        </Container>
      </section>

      {/* ================= PRODUCTS ================= */}
      <section className="border-t border-line bg-white py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead
              index="02"
              label="Our Products"
              title="Our Products"
              action={
                <Link to="/products" className={btnOutline}>
                  All Products
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              }
            >
              <p>Single-use natural rubber latex gloves for surgery, examination and specialised procedures.</p>
            </SectionHead>
          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {PRODUCT_CATEGORIES.map((p, i) => (
              <Link
                key={p.id}
                to={`/products#${p.id}`}
                aria-label={`${p.name}, Enquire Now`}
                data-reveal
                className="group relative flex flex-col overflow-hidden rounded-3xl bg-paper ring-1 ring-line transition-shadow hover:shadow-[0_30px_60px_-30px_rgba(7,20,15,0.35)]"
              >
                <div className="hero-field relative flex aspect-[4/3.4] items-center justify-center overflow-hidden">
                  <span className="absolute left-5 top-5 z-10 rounded-full bg-white/90 ring-1 ring-ink/10 px-3 py-1 font-mono text-[0.6875rem] font-semibold text-ink">0{i + 1}</span>
                  <span className="absolute bottom-5 right-5 z-10 rounded-full bg-white/90 ring-1 ring-ink/10 px-3 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-wider text-ink">
                    {p.brand}
                  </span>
                  <Img
                    src={p.image}
                    alt={p.name}
                    sizes="(min-width: 1024px) 31vw, 92vw"
                    photoClass="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    className="h-[86%] w-auto object-contain drop-shadow-[0_25px_30px_rgba(7,20,15,0.35)] transition-transform duration-700 ease-out group-hover:-translate-y-3 group-hover:rotate-[-3deg]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-brand-600">{p.badge}</p>
                  <h3 className="mt-3 text-2xl font-extrabold uppercase leading-none tracking-tight text-ink">{p.name}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/65">{p.shortDesc}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                    Enquire Now
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white transition-transform group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= SPEC NUMBERS ================= */}
      <section className="bg-grid-dark relative overflow-hidden bg-ink py-24 text-white sm:py-28">
        <Container>
          <div data-reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Label tone="dark">Carisafe Sterile Latex Surgical Gloves</Label>
              <h2 className="mt-5 text-5xl font-extrabold uppercase leading-[0.9] sm:text-7xl">
                Built to <span className="text-brand-400">specification</span>
              </h2>
            </div>
            <Link
              to="/products#specs"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white hover:text-ink lg:self-auto"
            >
              Full Technical Data
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="spec-grid mt-16 grid grid-cols-2 border-l border-t border-white/10 lg:grid-cols-6">
            {SPEC_NUMBERS.map((s) => (
              <div key={s.label} className="border-b border-r border-white/10 p-5 sm:p-7">
                <div className="overflow-hidden">
                  <p className="spec-num font-wide text-4xl font-black tracking-tight sm:text-5xl">
                    {s.value}
                    {s.unit && <span className="ml-1 text-base font-bold text-brand-400">{s.unit}</span>}
                  </p>
                </div>
                <p className="mt-4 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-white/65">{s.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= WHAT SETS US APART ================= */}
      <section className="py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Label index="03">Why Choose Us</Label>
              <h2 className="mt-5 text-5xl font-extrabold uppercase leading-[0.9] text-ink sm:text-7xl">What Sets Us Apart</h2>
              <div className="mt-10 grid grid-cols-2 gap-2.5">
                {WHY_CHOOSE_US.map((w) => (
                  <div key={w.title} className="rounded-2xl bg-white p-4 ring-1 ring-line">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white">
                      <Check className="h-4 w-4" />
                    </span>
                    <p className="mt-3 text-sm font-bold leading-tight text-ink">{w.title}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/65">{w.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ol className="lg:col-span-7">
            {WHAT_SETS_US_APART.map((item, i) => (
              <li data-reveal key={item.title} className="group grid grid-cols-12 gap-4 border-t border-ink/15 py-8 last:border-b">
                <span className="col-span-2 font-mono text-sm text-brand-600 sm:col-span-1">0{i + 1}</span>
                <div className="col-span-10 sm:col-span-11">
                  <h3 className="text-2xl font-extrabold uppercase leading-tight tracking-tight text-ink transition-colors group-hover:text-brand-600 sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-ink/65">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ================= MANUFACTURING PROCESS ================= */}
      <section className="border-y border-line bg-white py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead
              index="04"
              label="Manufacturing Process"
              title="Our Manufacturing Process"
              action={
                <Link to="/quality" className={btnOutline}>
                  Quality and Manufacturing Page
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            >
              <p>Seven controlled stages take natural rubber latex to a sterile, sealed glove, inside our automated plant.</p>
            </SectionHead>
          </div>

          <ol className="process-list relative mt-20 flex flex-col gap-10 lg:grid lg:grid-cols-7 lg:gap-4">
            <li aria-hidden className="absolute bottom-10 left-8 top-10 w-0.5 bg-line lg:hidden" />
            <li aria-hidden className="process-line-v absolute bottom-10 left-8 top-10 w-0.5 origin-top bg-brand-500 lg:hidden" />
            <li aria-hidden className="absolute left-[calc(100%/14)] right-[calc(100%/14)] top-10 hidden h-0.5 bg-line lg:block" />
            <li aria-hidden className="process-line-h absolute left-[calc(100%/14)] right-[calc(100%/14)] top-10 hidden h-0.5 origin-left bg-brand-500 lg:block" />

            {PROCESS.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.step} className="group relative flex items-start gap-6 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
                  <div className="process-dot relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink text-white ring-8 ring-white transition-all duration-300 group-hover:-translate-y-1.5 group-hover:bg-brand-500 lg:h-20 lg:w-20">
                    <Icon className="h-7 w-7 lg:h-8 lg:w-8" strokeWidth={1.6} />
                  </div>
                  <div className="process-text pt-1 lg:mt-6 lg:pt-0">
                    <p className="font-mono text-[0.6875rem] font-semibold tracking-wider text-brand-600">STEP {s.step}</p>
                    <h3 className="mt-1.5 text-lg font-extrabold uppercase leading-tight text-ink lg:text-[0.9rem] xl:text-xl">{s.label}</h3>
                    <p className="mt-2 text-sm leading-snug text-ink/65">{s.note}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      {/* ================= WHO WE SERVE ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="05" label="Who We Serve" title="Who We Serve">
              <p>
                From operating theatres to distribution warehouses, our gloves serve every part of healthcare. Surgeons rely on our sterile surgical
                gloves for long procedures, while doctors, dentists, lab teams and vets use our examination gloves for everyday care. Every glove is
                made from natural rubber latex at our own plant in Gujarat, checked batch by batch, and packed to reach hospitals, clinics and
                distributors in steady supply, with a capacity of 100 million gloves a year.
              </p>
            </SectionHead>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-5">
            {WHO_WE_SERVE.map((s, i) => {
              const Icon = SECTOR_ICONS[i];
              return (
                <div data-reveal key={s.title} className="group flex flex-col bg-white p-7 transition-colors hover:bg-ink">
                  <div className="flex items-center justify-between">
                    <Icon className="h-7 w-7 text-brand-600 transition-colors group-hover:text-brand-400" strokeWidth={1.6} />
                    <span className="font-mono text-[0.6875rem] text-ink/65 group-hover:text-white/65">0{i + 1}</span>
                  </div>
                  <h3 className="mt-12 text-xl font-extrabold uppercase leading-tight text-ink group-hover:text-white">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/65 group-hover:text-white/65">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ================= CERTIFICATIONS ================= */}
      <section className="border-t border-line bg-white py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead
              index="06"
              label="Certifications"
              title="Certifications"
              action={
                <Link to="/certificates" className={btnOutline}>
                  View All 5 Certificates
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            >
              <p>
                In healthcare, trust must be earned and verified. Our certifications show that every stage of our manufacturing meets recognised quality
                and regulatory requirements. Our quality system is certified to ISO 13485 for medical devices, our sterile surgical gloves carry the
                BIS licence under IS 13422, and our manufacturing licence is issued by CDSCO. Independent audits keep these approvals current, so
                hospitals, tenders and distributors can buy from us with confidence.
              </p>
            </SectionHead>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {homeCertifications.map((c) => (
              <a
                key={c.id}
                href={c.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-reveal
                className="group flex flex-col rounded-3xl bg-paper p-7 ring-1 ring-line transition-all hover:-translate-y-1 hover:bg-ink"
              >
                <div className="flex items-start justify-between gap-4">
                  <ShieldCheck className="h-8 w-8 text-brand-600 group-hover:text-brand-400" strokeWidth={1.5} />
                  <span className="font-mono text-[0.625rem] text-ink/65 group-hover:text-white/65">{c.certNumber}</span>
                </div>
                <h3 className="mt-10 text-3xl font-extrabold uppercase leading-none tracking-tight text-ink group-hover:text-white">{c.title}</h3>
                <p className="mt-3 flex-1 text-sm font-semibold leading-relaxed text-ink/75 group-hover:text-white/80">{c.subtitle}</p>
                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-4 group-hover:border-white/15">
                  <span className="font-mono text-[0.625rem] uppercase tracking-wider text-ink/65 group-hover:text-white/65">Valid: {c.validUntil}</span>
                  <ArrowUpRight className="h-5 w-5 text-ink group-hover:text-white" />
                </div>
              </a>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= KEY NUMBERS ================= */}
      <section className="bg-brand-500 py-20 text-ink sm:py-24">
        <Container>
          <div data-reveal className="flex items-center justify-between">
            <Label index="07" className="!text-ink">
              Key Numbers
            </Label>
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-ink/65">Optional Section</span>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-ink/15 md:grid-cols-3">
            {keyNumbers.map((n) => (
              <div data-reveal key={n.label} className="bg-brand-500 p-7 sm:p-9">
                <p className={`font-wide text-6xl font-black tracking-tight sm:text-7xl ${n.missing ? 'text-red-700' : ''}`}>{n.value}</p>
                <p className="mt-4 text-lg font-extrabold uppercase">{n.label}</p>
                <p className={`mt-2 text-sm leading-relaxed ${n.missing ? 'font-semibold text-red-800' : 'text-ink/70'}`}>{n.note}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= CUSTOMER FEEDBACK ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="08" label="Customer Feedback" title="What Our Clients Say">
              <MissingNote>
                Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha real client reviews / testimonials aane chahiye.
              </MissingNote>
            </SectionHead>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {feedbackPlaceholder.map((f) => (
              <figure data-reveal key={f.client} className="flex flex-col rounded-3xl border border-dashed border-red-300 bg-red-50/50 p-7">
                <Quote className="h-8 w-8 text-red-300" />
                <blockquote className="mt-6 flex-1 text-sm font-medium leading-relaxed text-red-600">
                  Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha real client review / testimonial aana chahiye (Lorem ipsum dolor sit
                  amet).
                </blockquote>
                <figcaption className="mt-8 border-t border-red-200 pt-4">
                  <p className="text-sm font-bold text-red-600">{f.client}</p>
                  <p className="mt-0.5 text-xs text-red-500">{f.city}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= OUR PLANT — scroll-driven 360° ================= */}
      <FactoryScroll />
    </div>
  );
}
