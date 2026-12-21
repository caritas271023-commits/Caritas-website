import { useRef } from 'react';
import { CheckCircle2, Download, ExternalLink } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { Container, MissingNote, SectionHead, useReveal } from '../components/ui';
import { CERTIFICATIONS } from '../data/siteData';

export function CertificatesPage() {
  const ref = useRef<HTMLDivElement | null>(null);
  useReveal(ref);

  return (
    <div ref={ref}>
      <PageBanner
        index="04"
        title="Certificates"
        subtitle="We are committed to meeting applicable quality and regulatory requirements, supported by relevant certifications and licences, including ISO, CDSCO and ISI."
        breadcrumb="Certificates"
        imageUrl="/images/machine-3.jpeg"
        imageAlt="Auto Quality Check Machine"
      />

      {/* ================= CERTIFICATIONS ================= */}
      <section id="certifications" className="bg-grid-dark scroll-mt-24 bg-ink py-24 text-white sm:py-32">
        <Container>
          <div data-reveal>
            <SectionHead index="01" label="Verified Compliance & Licences" title="Official Regulatory Credentials" tone="dark">
              <MissingNote tone="dark">
                Note: Brochure Pages 6–7 mein 9 blank certificate slots (1–9) diye hain — Drive mein 5 certificates available hain; slots 6–9 brochure mein
                missing/blank hain.
              </MissingNote>
            </SectionHead>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {CERTIFICATIONS.map((c) => (
              <article data-reveal key={c.id} className="flex flex-col rounded-3xl bg-white/[0.04] p-7 ring-1 ring-white/10 sm:p-8">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-wider text-brand-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Certificate
                </span>
                <h3 className="mt-6 text-3xl font-extrabold uppercase leading-none">{c.title}</h3>
                <p className="mt-2 text-sm text-white/60">{c.subtitle}</p>

                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-white/10 py-5 text-xs">
                  <div>
                    <dt className="font-mono uppercase tracking-wider text-white/65">Licence / Cert No.</dt>
                    <dd className="mt-1 font-mono font-bold text-white">{c.certNumber}</dd>
                  </div>
                  <div>
                    <dt className="font-mono uppercase tracking-wider text-white/65">Validity / Due</dt>
                    <dd className="mt-1 font-semibold text-brand-300">{c.validUntil}</dd>
                  </div>
                  <div>
                    <dt className="font-mono uppercase tracking-wider text-white/65">Issued / Registered</dt>
                    <dd className="mt-1 font-medium text-white/80">{c.issuedDate}</dd>
                  </div>
                  <div>
                    <dt className="font-mono uppercase tracking-wider text-white/65">Issuing Authority</dt>
                    <dd className="mt-1 font-medium text-white/80">{c.issuer}</dd>
                  </div>
                </dl>

                <p className="mt-5 flex-1 text-xs leading-relaxed text-white/65">Scope: {c.scope}</p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={c.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-brand-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Certificate PDF
                  </a>
                  <a
                    href={c.pdfUrl}
                    download
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
