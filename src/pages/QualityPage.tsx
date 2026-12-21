import { useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Microscope } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { Img } from '../components/Img';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { Container, Label, Photo, SectionHead, useReveal } from '../components/ui';
import { BROCHURE_MANUFACTURING_STAGES, SEVEN_STEP_PROCESS, SURGICAL_SPEC } from '../data/siteData';

const STANDARDS = [
  {
    code: 'ISO',
    meaning:
      'Supported by relevant certifications and licences, including ISO, CDSCO and ISI. (ISO 13485:2016 — Cert No: MDQMS/25M05518; ISO 9001:2015 — Cert No: QMS/25M06565)',
    missing: false,
  },
  {
    code: 'ISI',
    meaning:
      'Supported by relevant certifications and licences, including ISO, CDSCO and ISI. (BIS Licence CM/L-7200308910 — IS 13422 : 2024 Single-use Sterile Rubber Surgical Gloves)',
    missing: false,
  },
  {
    code: 'ASTM',
    meaning:
      'ASTM D 3577 is the standard specification for rubber surgical gloves. Our thickness, tensile strength and elongation are specified against its minimum limits.',
    missing: false,
  },
  {
    code: 'EN',
    meaning: 'Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha EN standard compliance aur uska 1-line meaning aana chahiye.',
    missing: true,
  },
];

const GALLERY = [
  { src: '/images/cover-page-photo.jpeg', title: 'Caritas Safety Products Private Limited' },
  { src: '/images/machine-1.jpeg', title: 'Stage 01: Production Line & Auto Stripping' },
  { src: '/images/machine-2.jpeg', title: 'Stage 02: Tumbling Area' },
  { src: '/images/machine-3.jpeg', title: 'Stage 03: Auto Quality Check Machine' },
  { src: '/images/machine-4.jpeg', title: 'Stage 04: Auto Walleting Machine' },
  { src: '/images/machine-5.jpeg', title: 'Stage 05: Outer Walleting Machine' },
  { src: '/images/machine-6.jpeg', title: 'Stage 06: Final Stage Sterility' },
];

/* Full journey: the two upstream stages + the 6 machine-driven brochure stages */
const JOURNEY = [
  { ...SEVEN_STEP_PROCESS[0], tagline: SEVEN_STEP_PROCESS[0].shortDesc },
  { ...SEVEN_STEP_PROCESS[1], tagline: SEVEN_STEP_PROCESS[1].shortDesc },
  ...BROCHURE_MANUFACTURING_STAGES,
].map((s, i) => ({ ...s, step: String(i + 1).padStart(2, '0') }));

const QC_TESTS = [
  { title: 'Freedom from Holes', desc: 'Water leak testing of sampled gloves from every batch.', value: 'AQL 0.65' },
  { title: 'Visual Defects', desc: 'Major and minor visual defects checked at Inspection Level 1.', value: 'AQL 1.5 / 2.5' },
  { title: 'Dimensions & Thickness', desc: 'Length, palm width and thickness at finger, palm and cuff.', value: '0.14–0.19 mm' },
  { title: 'Physical Properties', desc: 'Tensile strength, elongation and force at break, before and after ageing.', value: '27 MPa min.' },
  { title: 'Protein Content', desc: 'Extractable latex protein kept low to reduce allergy risk.', value: '< 150 µg/dm²' },
  { title: 'Powder Amount', desc: 'Powder content on powdered gloves is controlled and measured.', value: '< 15 mg/dm²' },
];

export function QualityPage() {
  const ref = useRef<HTMLDivElement | null>(null);
  useReveal(ref);
  // the certificates have their own page now: old links still work
  const { hash } = useLocation();
  if (hash === '#certifications') return <Navigate to="/certificates" replace />;

  return (
    <div ref={ref}>
      <PageBanner
        index="03"
        title="Quality and Manufacturing"
        subtitle="Consistency is not a bonus; it is the product. Discover our 7-stage automated manufacturing, laboratory inspection, and certified quality credentials."
        breadcrumb="Quality & Manufacturing"
        imageUrl="/images/machine-1.jpeg"
        imageAlt="Automated Dipping and Production Line"
      />

      {/* ================= QUALITY PROMISE ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Label index="01">Our Quality Promise</Label>
            </div>
            <div className="lg:col-span-8">
              <h2 className="text-4xl font-extrabold uppercase leading-[0.92] text-ink sm:text-6xl lg:text-7xl">
                Zero-Compromise Protection in Every Single Pair
              </h2>
              <p className="mt-8 max-w-3xl text-lg leading-relaxed text-ink/65 sm:text-xl">
                In medical-grade hand protection, consistency is not a bonus; it is the product. A surgical glove is only as dependable as the process
                behind it. That is why every glove we make passes through controlled, machine-driven stages, each designed to reduce variation, remove
                human error and deliver the same protection in every pair.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= MANUFACTURING JOURNEY ================= */}
      <section className="border-t border-line bg-white py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="02" label="Manufacturing Process" title="From Latex to Sterile Glove">
              <p>
                Two upstream stages prepare the latex; six machine-driven stages form, check, pack and sterilise every glove inside a clean, enclosed plant.
              </p>
            </SectionHead>
          </div>

          <ol className="mt-16 border-t border-ink/15">
            {JOURNEY.map((s) => (
              <li data-reveal key={s.title} className="grid gap-8 border-b border-ink/15 py-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-2">
                  <span className="font-wide text-6xl font-black leading-none text-brand-500 lg:text-7xl">{s.step}</span>
                </div>
                <div className="lg:col-span-5">
                  <p className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-ink/65">{s.tagline}</p>
                  <h3 className="mt-3 text-3xl font-extrabold uppercase leading-[0.95] text-ink sm:text-4xl">{s.title}</h3>
                  <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink/65">{s.detail}</p>
                </div>
                <div className="lg:col-span-5">
                  {s.image ? (
                    <div className="overflow-hidden rounded-3xl">
                      <Img src={s.image} alt={s.title} sizes="(min-width: 1024px) 38vw, 92vw" className="aspect-[16/10] w-full object-cover transition-transform duration-1000 hover:scale-105" />
                    </div>
                  ) : (
                    <ImagePlaceholder label={s.placeholderText} aspectClass="aspect-[16/10]" />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ================= QC & TESTING ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="03" label="Quality Control & Testing" title="Auto Quality Check Machine">
              <p>
                Automated inspection examines gloves for defects with a speed and accuracy that manual checking cannot sustain. Only gloves that meet our
                standard move forward. Sampled gloves from each batch are then tested in our laboratory.
              </p>
            </SectionHead>
          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-12">
            <div data-reveal className="grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:grid-cols-2 lg:col-span-8">
              {QC_TESTS.map((t, i) => (
                <div key={t.title} className="flex flex-col bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.6875rem] text-brand-600">T-0{i + 1}</span>
                    <span className="font-wide text-lg font-black text-ink">{t.value}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold uppercase text-ink">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/65">{t.desc}</p>
                </div>
              ))}
            </div>
            <div data-reveal className="flex flex-col gap-5 lg:col-span-4">
              <Photo src="/images/machine-3.jpeg" alt="Auto Quality Check Machine" caption="Auto Quality Check Machine" />
              <ImagePlaceholder label="Yaha Quality Control Lab Testing ki photo aani chahiye" aspectClass="aspect-[4/3]" />
            </div>
          </div>
          <p data-reveal className="mt-6 flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-wider text-ink/65">
            <Microscope className="h-4 w-4" /> Values for {SURGICAL_SPEC.title}
          </p>
        </Container>
      </section>

      {/* ================= STANDARDS ================= */}
      <section className="py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="04" label="Compliance Benchmarks" title="Standards We Follow" />
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
            {STANDARDS.map((st) => (
              <div data-reveal key={st.code} className={`p-7 ${st.missing ? 'bg-red-50/70' : 'bg-white'}`}>
                <p className={`font-wide text-5xl font-black ${st.missing ? 'text-red-500' : 'text-ink'}`}>{st.code}</p>
                <p className={`mt-6 text-sm leading-relaxed ${st.missing ? 'font-medium text-red-600' : 'text-ink/65'}`}>{st.meaning}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ================= GALLERY ================= */}
      <section className="border-t border-line bg-white py-24 sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="05" label="Factory & Lab Gallery" title="Inside Our Mehsana Manufacturing Facility" />
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY.map((img, i) => (
              <div data-reveal key={img.src}>
                <Photo src={img.src} alt={img.title} caption={img.title} index={String(i + 1).padStart(2, '0')} aspect="aspect-[16/10]" />
              </div>
            ))}
            <ImagePlaceholder label="Yaha Quality Testing Lab / Water Leak Test ki photo aani chahiye" aspectClass="aspect-[16/10] sm:aspect-auto sm:h-full" />
            <ImagePlaceholder label="Yaha Finished Carton Dispatch Warehouse ki photo aani chahiye" aspectClass="aspect-[16/10] sm:aspect-auto sm:h-full" />
          </div>
        </Container>
      </section>
    </div>
  );
}
