import { ChangeEvent, FormEvent, ReactNode, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
} from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { Container, Label, SectionHead, btnPrimary } from '../components/ui';
import { COMPANY_INFO } from '../data/siteData';

const fieldClass =
  'w-full rounded-xl border border-ink/15 bg-white px-4 py-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15';

function Field({ id, label, children, wide }: { id: string; label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="mb-2 block font-mono text-[0.625rem] font-medium uppercase tracking-[0.16em] text-ink/55">
        {label}
      </label>
      {children}
    </div>
  );
}

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-4 py-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-brand-400">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-ink/50">{label}</p>
        <div className="mt-1.5">{children}</div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialProduct = searchParams.get('product') || 'Sterile Latex Surgical Gloves';

  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    phone: '',
    email: '',
    customerType: 'Hospital',
    product: initialProduct,
    quantity: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const p = searchParams.get('product');
    if (p) setFormData((prev) => ({ ...prev, product: p }));
  }, [searchParams]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const update = (key: keyof typeof formData) => (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setFormData({ ...formData, [key]: e.target.value });

  const whatsappDirectUrl = `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
    `Hello Caritas Safety Products,\nName: ${formData.name || '-'}\nCompany: ${
      formData.companyName || '-'
    }\nCustomer Type: ${formData.customerType}\nProduct: ${formData.product}\nQuantity: ${
      formData.quantity || '-'
    }\nMessage: ${formData.message || 'Please send quotation.'}`
  )}`;

  return (
    <div>
      <PageBanner
        index="04"
        title="Contact Us"
        subtitle="We are happy to help. Reach out to our sales and manufacturing desk for quotations, samples, hospital tenders, and distributor partnerships."
        breadcrumb="Contact Us"
        placeholderLabel="Yaha Contact Us Banner / Office Reception ki image aani chahiye"
      />

      {/* ================= DETAILS + FORM ================= */}
      <section id="enquiry-form" className="scroll-mt-24 py-24 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Contact details */}
          <div className="lg:col-span-5">
            <Label index="01">Contact Details</Label>
            <h2 className="mt-5 text-4xl font-extrabold uppercase leading-[0.92] text-ink sm:text-5xl">{COMPANY_INFO.name}</h2>

            <div className="mt-8 divide-y divide-line border-y border-line">
              <InfoRow icon={<MapPin className="h-5 w-5" />} label="Factory Address">
                <p className="text-sm leading-relaxed text-ink">{COMPANY_INFO.factoryAddress}</p>
              </InfoRow>
              <InfoRow icon={<MapPin className="h-5 w-5" />} label="Registered Office">
                <p className="text-sm leading-relaxed text-ink">{COMPANY_INFO.registeredAddress}</p>
              </InfoRow>
              <InfoRow icon={<Mail className="h-5 w-5" />} label="Email">
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="text-sm font-semibold text-ink hover:text-brand-600"
                >
                  {COMPANY_INFO.email}
                </a>
              </InfoRow>
              <InfoRow icon={<Phone className="h-5 w-5" />} label="Phone Numbers">
                <div className="space-y-1.5">
                  {COMPANY_INFO.phones.map((p) => (
                    <a
                      key={p.raw}
                      href={`tel:+${p.raw}`}
                      className="block text-sm font-semibold text-ink hover:text-brand-600"
                    >
                      {p.number}{' '}
                      <span className="text-xs font-normal text-ink/50">({p.label})</span>
                    </a>
                  ))}
                </div>
              </InfoRow>
            </div>

            <a
              href={`https://wa.me/${COMPANY_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="h-4 w-4 fill-current" />
              Chat Directly on WhatsApp
            </a>

            {/* Business hours (optional) */}
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50/60 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-red-600">
                <Clock className="h-4 w-4" />
                Business Hours
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-red-600">
                Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha working days aur
                office/factory timings (e.g. Mon–Sat, 9:30 AM – 6:30 PM) aani chahiye.
              </p>
            </div>

            {/* Social links (optional) */}
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50/60 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-red-600">
                <Share2 className="h-4 w-4" />
                Social Links
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-red-600">
                Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha LinkedIn, Facebook,
                Instagram aur IndiaMART profile links aani chahiye.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {['LinkedIn', 'Facebook', 'Instagram', 'IndiaMART'].map((soc) => (
                  <a
                    key={soc}
                    href="#social-placeholder"
                    onClick={(e) => e.preventDefault()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:border-red-400"
                  >
                    Yaha {soc} Link aayega
                    <ExternalLink className="h-3 w-3 text-red-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Enquiry form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-10 lg:sticky lg:top-28">
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-600">
                Enquiry Form
              </span>
              <h2 className="mt-3 text-4xl font-extrabold uppercase text-ink sm:text-5xl">Request a Quote</h2>
              <p className="mt-2 text-sm text-ink/60">
                Fill in your requirement below and our team will respond to{' '}
                <span className="font-semibold text-ink">{COMPANY_INFO.email}</span> or via
                WhatsApp.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-xl border border-brand-200 bg-white p-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-brand-500" />
                  <h3 className="mt-4 text-2xl font-extrabold uppercase text-ink">Enquiry Ready to Dispatch!</h3>
                  <p className="mt-2 text-sm text-ink/60">
                    Thank you, <strong>{formData.name || 'Partner'}</strong>. You can also forward
                    this exact enquiry straight to WhatsApp or Email for instant response:
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send on WhatsApp
                    </a>
                    <a
                      href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
                        `Quote Request: ${formData.product}`
                      )}`}
                      className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-white"
                    >
                      <Mail className="h-4 w-4" />
                      Open Email Client
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-semibold text-ink/70"
                    >
                      Edit Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field id="enquiry-name" label="Your Name *">
                    <input
                      id="enquiry-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={update('name')}
                      placeholder="Full name"
                      className={fieldClass}
                    />
                  </Field>

                  <Field id="enquiry-company" label="Company / Hospital Name">
                    <input
                      id="enquiry-company"
                      name="companyName"
                      type="text"
                      value={formData.companyName}
                      onChange={update('companyName')}
                      placeholder="Organization name"
                      className={fieldClass}
                    />
                  </Field>

                  <Field id="enquiry-phone" label="Phone Number *">
                    <input
                      id="enquiry-phone"
                      name="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={update('phone')}
                      placeholder="+91 XXXXX XXXXX"
                      className={fieldClass}
                    />
                  </Field>

                  <Field id="enquiry-email" label="Email Address *">
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={update('email')}
                      placeholder="name@company.com"
                      className={fieldClass}
                    />
                  </Field>

                  <Field id="enquiry-customer-type" label="Customer Type">
                    <select
                      id="enquiry-customer-type"
                      name="customerType"
                      value={formData.customerType}
                      onChange={update('customerType')}
                      className={fieldClass}
                    >
                      <option value="Hospital">Hospital</option>
                      <option value="Distributor">Distributor</option>
                      <option value="Dental">Dental</option>
                      <option value="Lab">Lab</option>
                      <option value="Other">Other</option>
                    </select>
                  </Field>

                  <Field id="enquiry-product" label="Product of Interest">
                    <select
                      id="enquiry-product"
                      name="product"
                      value={formData.product}
                      onChange={update('product')}
                      className={fieldClass}
                    >
                      <option value="Sterile Latex Surgical Gloves">Sterile Latex Surgical Gloves</option>
                      <option value="Non-Sterile Latex Examination Gloves">
                        Non-Sterile Latex Examination Gloves
                      </option>
                      <option value="Specialty & Nitrile Gloves">Specialty &amp; Nitrile Gloves</option>
                      <option value="All Products / Bulk Mixed Order">
                        All Products / Bulk Mixed Order
                      </option>
                    </select>
                  </Field>

                  <Field id="enquiry-quantity" label="Estimated Quantity (Pairs / Boxes / Cartons)" wide>
                    <input
                      id="enquiry-quantity"
                      name="quantity"
                      type="text"
                      value={formData.quantity}
                      onChange={update('quantity')}
                      placeholder="e.g., 10,000 pairs / 200 cartons"
                      className={fieldClass}
                    />
                  </Field>

                  <Field id="enquiry-message" label="Message / Specifications" wide>
                    <textarea
                      id="enquiry-message"
                      name="message"
                      rows={4}
                      value={formData.message}
                      onChange={update('message')}
                      placeholder="Specify sizes, powdered/powder-free preference, or sample request..."
                      className={fieldClass}
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <button type="submit" className={`${btnPrimary} w-full py-4`}>
                      <Send className="h-4 w-4" />
                      Submit Enquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* ================= MAP ================= */}
      <section className="border-t border-line bg-white py-24 sm:py-28">
        <Container>
          <SectionHead
            index="02"
            label="Factory Location"
            title="Find Our Plant on Google Maps"
            action={
              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={btnPrimary}
              >
                Get Directions
                <ExternalLink className="h-4 w-4" />
              </a>
            }
          />

          <div className="mt-12 overflow-hidden rounded-3xl ring-1 ring-line">
            <iframe
              title="Caritas Safety Products Pvt. Ltd. Factory Location"
              src={COMPANY_INFO.googleMapsEmbedUrl}
              className="h-[26.25rem] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </section>
    </div>
  );
}
