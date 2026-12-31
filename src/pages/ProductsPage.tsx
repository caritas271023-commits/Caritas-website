import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Check, Download, FileText, Hand, MessageCircle, Package, Thermometer } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { Img } from '../components/Img';
import { LazyGlove3D } from '../components/LazyGlove3D';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { Container, Label, SectionHead, SpecList, btnGreen, btnOutline, btnPrimary, useReveal } from '../components/ui';
import {
  BROCHURE_MANUFACTURING_STAGES,
  COMPANY_INFO,
  DONNING_STEPS,
  NITRILE_PRODUCT,
  PRODUCT_CATEGORIES,
  PRODUCT_DETAILS_TABLE,
  REMOVAL_STEPS,
  SAFETY_NOTES,
  STORAGE_INSTRUCTIONS,
  SURGICAL_SPEC,
  EXAM_SPEC,
} from '../data/siteData';


/** tab id -> section on the page */
const TAB_SECTIONS: [string, string][] = [['all', 'range'], ...PRODUCT_CATEGORIES.map((c): [string, string] => [c.id, c.id]), ['specs', 'specs']];

const isPlaceholder = (v: string) => v.includes('Lorem');

const th = 'px-5 py-4 text-left font-mono text-[0.625rem] font-medium uppercase tracking-[0.16em] text-white/60';
const td = 'px-5 py-4 text-sm';

export function ProductsPage() {
  const [activeTab, setActiveTab] = useState<string>('all');
  const ref = useRef<HTMLDivElement | null>(null);
  useReveal(ref);

  // the tab follows the section on screen: a section is "on screen" when it crosses a line 40% down the window
  const tabs = useRef<HTMLDivElement | null>(null);
  const goingTo = useRef<string | null>(null); // a tab was pressed: do not light up the tabs in between
  useEffect(() => {
    const parts = TAB_SECTIONS.map(([tab, id]) => ({ tab, el: document.getElementById(id) })).filter((x): x is { tab: string; el: HTMLElement } => !!x.el);
    const io = new IntersectionObserver(
      (list) => {
        const hit = list.find((e) => e.isIntersecting);
        let tab = parts.find((x) => x.el === hit?.target)?.tab;
        // above the first section, or below the last one
        const line = window.innerHeight * 0.4;
        if (!tab && parts[0].el.getBoundingClientRect().top > line) tab = 'all';
        if (!tab && parts[parts.length - 1].el.getBoundingClientRect().bottom < line) tab = 'specs';
        if (!tab || (goingTo.current && goingTo.current !== tab)) return;
        goingTo.current = null;
        setActiveTab(tab);
      },
      { rootMargin: '-40% 0px -60% 0px' },
    );
    parts.forEach((x) => io.observe(x.el));
    const free = () => (goingTo.current = null);
    window.addEventListener('wheel', free, { passive: true });
    window.addEventListener('touchmove', free, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('wheel', free);
      window.removeEventListener('touchmove', free);
    };
  }, []);

  // on a phone the bar is wider than the screen: keep the lit tab in view
  useEffect(() => {
    const bar = tabs.current;
    const b = bar?.querySelector<HTMLElement>('[aria-current]');
    if (bar && b) bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  }, [activeTab]);

  const scrollTo = (id: string) => {
    goingTo.current = id === activeTab ? null : id;
    setActiveTab(id);
    document.getElementById(id === 'all' ? 'range' : id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const waLink = (name: string) =>
    `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(`Hello Caritas Safety Products Team, I would like a quote for ${name}.`)}`;

  return (
    <div ref={ref}>
      <PageBanner
        title="Our Products"
        subtitle="Medical-grade latex surgical gloves, examination gloves, and specialty nitrile gloves engineered for clinical safety, comfort, and reliability."
        breadcrumb="Products"
        imageUrl="/renders/glove-surgical.webp"
        imageAlt="Carisafe sterile latex surgical gloves (3D render)"
        render
      />

      {/* ================= CATEGORY TABS ================= */}
      <div className="sticky top-[5.5rem] z-30 mt-4 sm:top-24">
        <Container>
          <div ref={tabs} className="relative flex gap-1 overflow-x-auto rounded-full bg-white/90 p-1.5 shadow-[0_10px_30px_-15px_rgba(7,20,15,0.3)] ring-1 ring-line backdrop-blur-xl">
            {[{ id: 'all', name: 'All Categories' }, ...PRODUCT_CATEGORIES, { id: 'specs', name: 'Technical Data' }].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => scrollTo(c.id)}
                aria-current={activeTab === c.id ? 'true' : undefined}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === c.id ? 'bg-ink text-white' : 'text-ink/65 hover:bg-ink/5 hover:text-ink'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </Container>
      </div>

      {/* ================= 3D PREVIEW ================= */}
      <section id="range" className="scroll-mt-40 py-24 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-5">
            <Label>Interactive 3D Glove Preview</Label>
            <h2 className="mt-5 text-5xl font-extrabold uppercase leading-[0.9] text-ink sm:text-6xl">Powdered &amp; Powder-Free Variants</h2>
            <p className="mt-6 text-base leading-relaxed text-ink/65">{COMPANY_INFO.brochureIntro}</p>
          </div>
          <div data-reveal className="lg:col-span-7">
            <div data-no-edit>
              <LazyGlove3D />
            </div>
          </div>
        </Container>
      </section>

      {/* ================= SURGICAL, EXAMINATION & NITRILE ================= */}
      {[...PRODUCT_CATEGORIES.slice(0, 2), NITRILE_PRODUCT].map((p, idx) => (
        <section key={p.id} id={p.id} className={`scroll-mt-40 border-t border-line py-24 sm:py-28 ${idx === 1 ? '' : 'bg-white'}`}>
          <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className={`lg:col-span-5 ${idx === 1 ? 'lg:order-2' : ''}`}>
              <div className="hero-field relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl lg:sticky lg:top-44">
                {idx < 2 && <span className="absolute left-6 top-6 z-10 rounded-full bg-white/90 ring-1 ring-ink/10 px-3 py-1 font-mono text-xs font-semibold text-ink">0{idx + 1} / 03</span>}
                {idx < 2 && <span className="absolute bottom-6 left-6 z-10 [:has(>img.object-cover)>&]:hidden font-mono text-[0.625rem] uppercase tracking-[0.18em] text-ink/70">3D Render</span>}
                <Img src={p.image} alt={p.name} sizes="(min-width: 1024px) 40vw, 92vw" photoClass="absolute inset-0 h-full w-full object-cover object-top" className={idx < 2 ? 'h-[80%] w-auto object-contain drop-shadow-[0_30px_35px_rgba(7,20,15,0.4)]' : 'absolute inset-0 h-full w-full object-cover object-top'} />
              </div>
            </div>

            <div data-reveal className="lg:col-span-7">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-ink px-3 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-wider text-white">{p.brand}</span>
                <span className="rounded-full bg-brand-100 px-3 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-wider text-brand-700">
                  {p.badge}
                </span>
              </div>
              <h2 className="mt-6 text-4xl font-extrabold uppercase leading-[0.92] text-ink sm:text-6xl">{p.name}</h2>
              <p className="mt-6 text-base leading-relaxed text-ink/65 sm:text-lg">{p.description}</p>

              <div className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:grid-cols-2">
                <div className="bg-white p-6">
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-ink/65">Available Options</p>
                  <ul className="mt-4 space-y-3">
                    {p.options.map((o) => (
                      <li key={o} className="flex items-start gap-2.5 text-sm font-medium text-ink">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={p.sizes.length ? 'bg-white p-6' : 'bg-red-50/70 p-6'}>
                  <p className={`font-mono text-[0.625rem] uppercase tracking-[0.16em] ${p.sizes.length ? 'text-ink/65' : 'text-red-600'}`}>
                    Available Sizes {p.sizes.length ? '' : '(Missing Data)'}
                  </p>
                  {p.sizes.length ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {p.sizes.map((s) => (
                        <span key={s} data-edit-item className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-paper px-2 font-mono text-sm font-semibold text-ink ring-1 ring-line">
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-sm font-medium text-red-600">
                      Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha {p.name} ke exact sizes aane chahiye.
                    </p>
                  )}
                </div>
              </div>

              <ul className="mt-8 divide-y divide-line border-y border-line">
                {p.features.map((f, i) => (
                  <li key={f} className="flex items-center gap-4 py-3.5 text-[0.9375rem] text-ink/80">
                    <span className="font-mono text-[0.6875rem] text-brand-600">0{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/contact#enquiry-form" className={btnPrimary}>
                  Enquire Now <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a href={waLink(p.name)} target="_blank" rel="noopener noreferrer" className={btnOutline}>
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
                {idx === 0 && (
                  <button type="button" onClick={() => scrollTo('specs')} className={btnOutline}>
                    Technical Data
                  </button>
                )}
              </div>
            </div>
          </Container>
        </section>
      ))}

      {/* ================= TECHNICAL DATA ================= */}
      <section id="specs" className="scroll-mt-40 py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="04" label="Technical Data Sheet" title={SURGICAL_SPEC.title}>
              <p>Product description, physical dimensions, thickness and physical properties of Carisafe sterile latex surgical gloves.</p>
            </SectionHead>
          </div>

          <div className="spec-boxes mt-14 grid gap-5 lg:grid-cols-12">
            <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-line lg:col-span-5">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Product Description</p>
              <div className="mt-5">
                <SpecList rows={SURGICAL_SPEC.description as [string, string][]} />
              </div>
            </div>

            <div data-reveal className="overflow-hidden rounded-3xl bg-ink text-white lg:col-span-7">
              <p className="px-7 pt-7 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-400">Physical Dimension</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[30rem]">
                  <thead className="border-y border-white/10">
                    <tr>
                      <th scope="col" className={th}>Size</th>
                      <th scope="col" className={th}>Min. Length (mm)</th>
                      <th scope="col" className={th}>Palm Width (mm)</th>
                      <th scope="col" className={th}>Weight / Pair (g)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {SURGICAL_SPEC.dimensions.map((d) => (
                      <tr key={d.size} className="transition-colors hover:bg-white/5">
                        <td className={`${td} font-wide font-extrabold text-brand-400`}>{d.size}</td>
                        <td className={`${td} font-mono`}>{d.length}</td>
                        <td className={`${td} font-mono`}>{d.palm}</td>
                        <td className={`${td} font-mono`}>{d.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div data-reveal className="@container rounded-3xl bg-white p-7 ring-1 ring-line lg:col-span-4">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Minimum Thickness</p>
              <div className="mt-6 grid gap-5 @lg:grid-cols-3 @lg:gap-7">
                {SURGICAL_SPEC.thickness.map((t) => (
                  <div key={t.location} data-edit-item className="flex flex-col">
                    <div className="flex items-baseline justify-between gap-3 @lg:flex-1 @lg:flex-col @lg:gap-1">
                      <span className="text-sm text-ink/65">{t.location}</span>
                      <span className="font-wide text-2xl font-black text-ink">
                        {t.value}
                        <span className="ml-1 text-xs font-bold text-brand-600">mm</span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-paper">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${(parseFloat(t.value) / 0.2) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div data-reveal className="overflow-hidden rounded-3xl bg-white ring-1 ring-line lg:col-span-8">
              <p className="px-7 pt-7 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Physical Properties</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[30rem]">
                  <thead className="border-y border-line bg-paper">
                    <tr>
                      <th scope="col" className={`${th} !text-ink/65`}>Characteristic</th>
                      <th scope="col" className={`${th} !text-ink/65`}>Before Ageing</th>
                      <th scope="col" className={`${th} !text-ink/65`}>After Ageing (100 ± 2 °C, 22 h)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {SURGICAL_SPEC.physical.map((r) => (
                      <tr key={r.name}>
                        <td className={`${td} font-semibold text-ink`}>{r.name}</td>
                        <td className={`${td} font-mono text-ink`}>{r.before}</td>
                        <td className={`${td} font-mono text-ink`}>{r.after}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-line lg:col-span-7">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Product Safety</p>
              <div className="mt-5">
                <SpecList rows={SURGICAL_SPEC.safety as [string, string][]} />
              </div>
            </div>

            <div data-reveal className="flex flex-col overflow-hidden rounded-3xl bg-ink text-white ring-1 ring-line lg:col-span-5">
              <Img
                src="/images/carisafe-surgical-box.webp"
                alt="Carisafe latex surgical gloves box"
                sizes="(min-width: 1024px) 40vw, 92vw"
                className="h-60 w-full grow bg-white object-contain p-3"
              />
              <p className="px-7 pt-5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-white/70">Product Packaging</p>
              <ul className="mt-2 space-y-3 px-7 pb-6">
                {SURGICAL_SPEC.packaging.map((x) => (
                  <li key={x} className="text-xl font-extrabold uppercase leading-tight">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= EXAM TECHNICAL DATA ================= */}
      <section className="border-t border-line py-24 sm:py-28">
        <Container>
          <div data-reveal>
            <SectionHead index="04.1" label="Technical Data Sheet" title={EXAM_SPEC.title}>
              <p>Product description, physical dimensions, thickness and safety limits of our powdered and powder-free examination gloves.</p>
            </SectionHead>
          </div>
          <div className="spec-boxes mt-14 grid gap-5 lg:grid-cols-12">
            <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-line lg:col-span-5">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Product Description</p>
              <div className="mt-5">
                <SpecList rows={EXAM_SPEC.description} />
              </div>
            </div>
            <div data-reveal className="overflow-hidden rounded-3xl bg-ink text-white lg:col-span-7">
              <p className="px-7 pt-7 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-400">Physical Dimension</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[30rem]">
                  <thead className="border-y border-white/10">
                    <tr>
                      <th scope="col" className={th}>Size</th>
                      <th scope="col" className={th}>Palm Width (mm)</th>
                      <th scope="col" className={th}>Weight / Glove (g) — Powdered</th>
                      <th scope="col" className={th}>Weight / Glove (g) — Powder-Free</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {EXAM_SPEC.dimensions.map((d) => (
                      <tr key={d.size} className="transition-colors hover:bg-white/5">
                        <td className={`${td} font-wide font-extrabold text-brand-400`}>{d.size}</td>
                        <td className={`${td} font-mono`}>{d.palm}</td>
                        <td className={`${td} font-mono`}>{d.weightP}</td>
                        <td className={`${td} font-mono`}>{d.weightPF}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid gap-px border-t border-white/10 bg-white/10 sm:grid-cols-2">
                {EXAM_SPEC.thickness.map((t) => (
                  <div key={t.location} data-edit-item className="bg-ink px-7 py-5">
                    <p className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-white/65">Min. Thickness · {t.location}</p>
                    <p className="mt-1 font-wide text-2xl font-extrabold">{t.value} mm</p>
                  </div>
                ))}
              </div>
            </div>
            <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-line lg:col-span-7">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Safety &amp; Quality</p>
              <div className="mt-5">
                <SpecList rows={EXAM_SPEC.safety} />
              </div>
            </div>
            <div data-reveal className="flex flex-col rounded-3xl bg-brand-500 p-7 text-ink lg:col-span-5">
              <Package className="h-8 w-8" strokeWidth={1.5} />
              <p className="mt-auto pt-6 font-mono text-[0.6875rem] uppercase tracking-[0.18em]">Product Packaging</p>
              <ul className="mt-4 space-y-3">
                {EXAM_SPEC.packaging.map((x) => (
                  <li key={x} className="text-xl font-extrabold uppercase leading-tight">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= PRODUCT DETAILS TABLE ================= */}
      <section className="border-t border-line bg-white py-24 sm:py-28">
        <Container>
          <div data-reveal>
            <SectionHead index="05" label="Technical Specifications" title="Product Details Table">
              <p>Sizes, length, minimum thickness, colour and carton packing for every glove we make.</p>
            </SectionHead>
          </div>
          <div data-reveal className="mt-12 overflow-x-auto rounded-3xl ring-1 ring-line">
            <table className="w-full min-w-[56rem] text-left">
              <thead className="bg-ink">
                <tr>
                  {['Glove Type', 'Sizes', 'Length', 'Thickness', 'Colour', 'Packing'].map((h) => (
                    <th key={h} scope="col" className={th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {PRODUCT_DETAILS_TABLE.map((row) => (
                  <tr key={row.type} className="transition-colors hover:bg-paper">
                    <td className={`${td} font-bold text-ink`}>{row.type}</td>
                    {[row.sizes, row.length, row.thickness, row.colour, row.packing].map((cell, i) => (
                      <td key={i} className={`${td} ${isPlaceholder(cell) ? 'font-medium text-red-600' : 'text-ink/75'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      {/* ================= PACKAGING ================= */}
      <section className="py-24 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-5">
            <Label>Packaging Information</Label>
            <h2 className="mt-5 text-5xl font-extrabold uppercase leading-[0.9] text-ink sm:text-6xl">Auto Walleting &amp; Outer Walleting</h2>
            <p className="mt-6 text-base leading-relaxed text-ink/65">
              {BROCHURE_MANUFACTURING_STAGES[3].detail} {BROCHURE_MANUFACTURING_STAGES[4].detail}
            </p>
            <ul className="mt-6 space-y-2 text-sm text-ink/75">
              {[
                'Sterile surgical gloves: each pair in an inner & outer wallet, 50 or 25 pairs per box',
                'Examination gloves: 100 pieces per dispenser box',
                'Specialty gloves: 25 or 50 pairs per box',
              ].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <figure className="overflow-hidden rounded-3xl bg-ink">
              <Img src="/images/machine-5.jpeg" alt="Outer Wallet Sealing Machine" sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw" className="aspect-[4/5] w-full object-cover" />
              <figcaption className="px-5 py-4 text-sm font-semibold text-white">Outer Wallet Sealing Machine</figcaption>
            </figure>
            <ImagePlaceholder label="Yaha Box & Master Carton Packaging ki photo aani chahiye" aspectClass="aspect-[4/5]" />
          </div>
        </Container>
      </section>

      {/* ================= INSTRUCTIONS FOR USE ================= */}
      <section className="bg-grid border-t border-line py-24 sm:py-28">
        <Container>
          <div data-reveal>
            <SectionHead index="06" label="Instructions for Use" title="Storage, Donning & Safety">
              <p>How to store, put on and remove sterile latex surgical gloves safely.</p>
            </SectionHead>
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-line">
              <Thermometer className="h-7 w-7 text-brand-600" strokeWidth={1.5} />
              <h3 className="mt-6 text-2xl font-extrabold uppercase text-ink">Storage</h3>
              <ul className="mt-5 space-y-3">
                {STORAGE_INSTRUCTIONS.map((s) => (
                  <li key={s} className="flex gap-2.5 text-sm leading-relaxed text-ink/70">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal className="rounded-3xl bg-ink p-7 text-white">
              <Hand className="h-7 w-7 text-brand-400" strokeWidth={1.5} />
              <h3 className="mt-6 text-2xl font-extrabold uppercase">Donning &amp; Removal</h3>
              <ol className="mt-5 space-y-3">
                {DONNING_STEPS.map((s, i) => (
                  <li key={s} className="flex gap-3 text-sm leading-relaxed text-white/75">
                    <span className="font-mono text-xs text-brand-400">0{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <p className="mt-6 border-t border-white/10 pt-5 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-brand-400">Removal</p>
              <ol className="mt-3 space-y-3">
                {REMOVAL_STEPS.map((s, i) => (
                  <li key={s} className="flex gap-3 text-sm leading-relaxed text-white/75">
                    <span className="font-mono text-xs text-brand-400">0{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
            <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-line">
              <AlertTriangle className="h-7 w-7 text-amber-500" strokeWidth={1.5} />
              <h3 className="mt-6 text-2xl font-extrabold uppercase text-ink">Warnings &amp; Precautions</h3>
              <ul className="mt-5 space-y-3">
                {SAFETY_NOTES.map((s) => (
                  <li key={s} className="flex gap-2.5 text-sm leading-relaxed text-ink/70">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-amber-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= DOWNLOAD ================= */}
      <section className="py-20">
        <Container>
          <div data-reveal className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-white p-8 ring-1 ring-line sm:flex-row sm:items-center sm:p-10">
            <div className="flex items-start gap-5">
              <FileText className="h-10 w-10 shrink-0 text-brand-600" strokeWidth={1.4} />
              <div>
                <h3 className="text-2xl font-extrabold uppercase text-ink">Download Brochure &amp; Catalogue</h3>
                <p className="mt-1 text-sm text-ink/65">
                  Download the Caritas Safety Products 8-Page Brochure Content PDF or request a custom technical datasheet.
                </p>
              </div>
            </div>
            <a href="/docs/Caritas-Brochure.pdf" download="Caritas-Safety-Brochure.pdf" className={`${btnGreen} shrink-0`}>
              <Download className="h-4 w-4" />
              Download PDF Catalogue
            </a>
          </div>
        </Container>
      </section>
    </div>
  );
}
