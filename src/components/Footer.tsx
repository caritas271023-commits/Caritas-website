import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, Mail, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';
import { useOpenLogin } from '../editor/SiteEditor';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/products', label: 'Products' },
  { to: '/quality', label: 'Quality & Manufacturing' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/contact', label: 'Contact Us' },
];

const colHead = 'font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-300';

export function Footer() {
  const openLogin = useOpenLogin();
  return (
    <footer className="relative overflow-hidden bg-ink text-white/80">
      <div className="mx-auto max-w-[90rem] px-5 pt-20 sm:px-8 lg:px-12">
        {/* CTA strip */}
        <div className="flex flex-col gap-8 border-b border-white/10 pb-14 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-3xl text-4xl font-extrabold uppercase leading-[0.95] text-white sm:text-6xl">
            Partner with <span className="text-brand-400">Caritas</span> Safety Products
          </h2>
          <Link
            to="/contact#enquiry-form"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-brand-600 px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ink lg:self-auto"
          >
            Request a Quote
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col items-start lg:col-span-4">
            {/* the logo below already carries the name; kept so that texts saved in the page editor still find their place */}
            <p className="hidden">{COMPANY_INFO.shortName}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              {COMPANY_INFO.name} — Specialized manufacturer of sterile latex surgical gloves, examination gloves, and
              nitrile gloves.
            </p>
            <dl className="mt-6 space-y-2.5 text-xs">
              <div className="flex gap-3">
                <dt className="w-14 shrink-0 font-mono uppercase text-white/70">GSTIN</dt>
                <dd className="font-mono text-white/80">{COMPANY_INFO.gstNumber}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-14 shrink-0 font-mono uppercase text-white/70">Udyam</dt>
                <dd className="font-mono text-white/80">{COMPANY_INFO.udyamNumber}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-14 shrink-0 font-mono uppercase text-white/70">CIN</dt>
                <dd className="font-mono text-white/80">
                  Website Plan ke hisaab se yeh data brochure mein nahi hai — Yaha Company CIN Number aana chahiye
                </dd>
              </div>
            </dl>
            {/* shown first; last in the code so the numbering of the page editor does not move */}
            <img
              src="/images/caritas-logo.webp"
              width={640}
              height={162}
              loading="lazy"
              alt="Caritas Safety Products Pvt. Ltd. logo"
              className="order-first h-14 w-auto max-w-full brightness-0 invert"
            />
          </div>

          <div className="lg:col-span-2">
            <h3 className={colHead}>Quick Links</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className={colHead}>Locations</h3>
            <div className="mt-5 space-y-5 text-sm">
              <div>
                <p className="font-semibold text-white">Factory Address</p>
                <p className="mt-1 text-xs leading-relaxed">{COMPANY_INFO.factoryAddress}</p>
              </div>
              <div>
                <p className="font-semibold text-white">Registered Office</p>
                <p className="mt-1 text-xs leading-relaxed">{COMPANY_INFO.registeredAddress}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className={colHead}>Direct Contact</h3>
            <div className="mt-5 space-y-3.5 text-sm">
              <a href={`mailto:${COMPANY_INFO.email}`} className="flex items-center gap-3 transition-colors hover:text-white">
                <Mail className="h-4 w-4 text-brand-400" />
                {COMPANY_INFO.email}
              </a>
              {COMPANY_INFO.phones.map((p) => (
                <a key={p.raw} href={`tel:+${p.raw}`} className="flex items-start gap-3 transition-colors hover:text-white">
                  <Phone className="mt-0.5 h-4 w-4 text-brand-400" />
                  <span>
                    {p.number}
                    <span className="block text-xs text-white/70">{p.label}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-6 font-mono text-[0.6875rem] uppercase tracking-wider text-white/70 md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.
          </p>
          <p>ISO 13485:2016 · ISO 9001:2015 · BIS IS 13422:2024 · CDSCO Form MD-5</p>
          {/* opens the page editor (password) */}
          <button
            type="button"
            data-no-edit
            onClick={openLogin}
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 px-5 py-2.5 font-sans text-sm font-semibold normal-case tracking-normal text-white transition-colors hover:bg-white hover:text-ink"
          >
            <Lock className="h-4 w-4" />
            Login
          </button>
        </div>
      </div>

      {/* Giant wordmark */}
      <p
        aria-hidden="true"
        className="font-wide pointer-events-none select-none whitespace-nowrap px-2 text-center text-[17.5vw] font-black uppercase leading-[0.78] tracking-[-0.06em] bg-gradient-to-r from-white/[0.06] to-white/[0.06] bg-clip-text text-transparent"
      >
        Caritas
      </p>
    </footer>
  );
}
