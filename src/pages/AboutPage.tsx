import { useRef } from 'react';
import { Award, CheckCircle2, Eye, HeartHandshake, ShieldCheck, Target } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { Container, Label, Photo, SectionHead, SpecList, useReveal } from '../components/ui';
import {
  COMPANY_INFO,
  COMPANY_STORY,
  MISSION,
  VALUES,
  VISION_AND_DIRECTION,
  WHAT_SETS_US_APART,
} from '../data/siteData';

const VALUE_ICONS = [Award, ShieldCheck, CheckCircle2, HeartHandshake];

/* the home page shows the same points: the last three are said in other words here */
const STRENGTHS = [
  ...WHAT_SETS_US_APART.slice(0, 4),
  { title: 'Certificates You Can Check', desc: 'Our work is backed by ISO, CDSCO and ISI certificates and licences. You can open and read each one on our Certificates page.' },
  { title: 'Ready for Bulk Orders', desc: 'Our plant is set up for large orders and regular supply, so you can plan your stock with ease.' },
  { title: 'A Partner for the Long Term', desc: 'Steady quality, fair prices, delivery on time and quick answers: this is how we build long relationships.' },
];

export function AboutPage() {
  const ref = useRef<HTMLDivElement | null>(null);
  useReveal(ref);

  const snapshot: [string, string][] = [
    ['Legal Entity', 'Caritas Safety Products Pvt. Ltd.'],
    ['Brands', 'Carisafe · Onsafe'],
    ['Incorporated', COMPANY_INFO.incorporationDate],
    ['Manufacturing Since', COMPANY_INFO.commencementDate],
    ['Udyam MSME', COMPANY_INFO.udyamNumber],
    ['GSTIN', COMPANY_INFO.gstNumber],
  ];

  return (
    <div ref={ref}>
      <PageBanner
        index="01"
        title="About Us"
        subtitle={
          <>
            <p>
              Caritas Safety Products Pvt. Ltd. is an India-based manufacturer specialising in high-quality latex surgical and examination gloves. Located in Mehsana, Gujarat, our automated manufacturing facility combines advanced technology, skilled expertise and stringent quality control to deliver reliable medical hand protection.
            </p>
            <p className="mt-5">
              With an annual production capacity of 100 million gloves, we serve domestic and international markets through our own Carisafe brand and OEM private-label manufacturing partnerships. Driven by quality, precision and continuous improvement, we are committed to delivering dependable products that meet the evolving needs of the global healthcare industry. Caritas – Protecting the Hands That Protect the World.
            </p>
          </>
        }
        breadcrumb="About Us"
        imageUrl="/images/factory-aerial.jpeg"
        imageAlt="Caritas Safety Products Factory Campus"
      />

      {/* ================= COMPANY STORY ================= */}
      <section className="py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-7">
            <Label index="01">Company Story</Label>
            <h2 className="mt-5 text-4xl font-extrabold uppercase leading-[0.92] text-ink sm:text-6xl">{COMPANY_INFO.name}</h2>
            <div className="mt-8 space-y-5 text-base leading-relaxed text-ink/65 sm:text-lg">
              {COMPANY_STORY.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <p>
                We manufacture surgical latex gloves (powdered and powder-free), latex examination gloves, and nitrile examination gloves tailored for
                hospitals, clinics, laboratories, dental practices, and medical distributors across domestic and international markets.
              </p>
            </div>
          </div>

          <aside data-reveal className="lg:col-span-5">
            <div className="rounded-3xl bg-white p-7 ring-1 ring-line lg:sticky lg:top-28">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">Corporate Snapshot</p>
              <div className="mt-5">
                <SpecList rows={snapshot} />
              </div>
            </div>
          </aside>
        </Container>
      </section>

      {/* ================= MISSION & VISION ================= */}
      <section className="pb-24 sm:pb-32">
        <Container className="grid gap-5 md:grid-cols-2">
          <article data-reveal className="flex flex-col rounded-3xl bg-white p-8 ring-1 ring-line sm:p-12">
            <Target className="h-9 w-9 text-brand-600" strokeWidth={1.5} />
            <h3 className="mt-10 text-4xl font-extrabold uppercase text-ink">Our Mission</h3>
            <p className="mt-5 text-lg leading-relaxed text-ink/70">{MISSION}</p>
            <p className="mt-4 text-base leading-relaxed text-ink/65">
              Our purpose is simple: to deliver reliable hand protection that lets healthcare professionals work with confidence and keeps patients safe.
            </p>
          </article>
          <article data-reveal className="bg-grid-dark flex flex-col rounded-3xl bg-ink p-8 text-white sm:p-12">
            <Eye className="h-9 w-9 text-brand-400" strokeWidth={1.5} />
            <h3 className="mt-10 text-4xl font-extrabold uppercase">Our Vision</h3>
            <p className="mt-5 text-lg leading-relaxed text-white/75">{VISION_AND_DIRECTION.globalVision}</p>
            <p className="mt-4 text-base leading-relaxed text-white/65">{VISION_AND_DIRECTION.continuousImprovement}</p>
          </article>
        </Container>
      </section>

      {/* ================= OUR FACTORY ================= */}
      <section className="border-y border-line bg-white py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="02" label="Our Factory" title="Automated Plant in Untva, Kadi, Mehsana (Gujarat)">
              <p className="text-sm">
                {COMPANY_INFO.factoryAddress}.{' '}
                <strong className="font-semibold text-ink">Production capacity: 100 million gloves per year.</strong>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <p className="inline-flex rounded-full bg-ink px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-wider text-white">
                  6-Stage Automated Facility
                </p>
                <p className="inline-flex rounded-full bg-brand-500 px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-wider text-ink">
                  100 Million Gloves / Year
                </p>
              </div>
            </SectionHead>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['/images/formers-dipping.jpeg', 'Glove Formers at the Dipping Line'],
              ['/images/walleting-front.jpeg', 'Four Side Seal Pouch Machine'],
              ['/images/sterilisation-chambers.jpeg', 'Sterilisation Chambers'],
            ].map(([src, cap], i) => (
              <div data-reveal key={src}>
                <Photo src={src} alt={cap} caption={cap} index={`0${i + 1}`} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= WHAT SETS US APART ================= */}
      <section className="bg-grid-dark bg-ink py-24 text-white sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="03" label="What Makes Us Different" title="Our Strengths" tone="dark" />
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {STRENGTHS.map((w, i) => (
              <div data-reveal key={w.title} className="bg-ink p-7 sm:p-8">
                <span className="font-mono text-xs text-brand-400">0{i + 1}</span>
                <h3 className="mt-6 text-xl font-extrabold uppercase leading-tight">{w.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{w.desc}</p>
              </div>
            ))}
            <div className="hidden bg-brand-500 p-8 text-ink lg:flex lg:flex-col lg:justify-end">
              <p className="font-wide text-5xl font-black uppercase leading-none">Carisafe</p>
              <p className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.18em]">Made in India</p>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= OUR VALUES ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="04" label="Our Values" title="Our Values" />
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <div data-reveal key={v.title} className="group rounded-3xl bg-white p-7 ring-1 ring-line transition-colors hover:bg-brand-500">
                  <Icon className="h-8 w-8 text-brand-600 group-hover:text-ink" strokeWidth={1.5} />
                  <h3 className="mt-12 text-2xl font-extrabold uppercase text-ink">{v.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/65 group-hover:text-ink/80">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

    </div>
  );
}
