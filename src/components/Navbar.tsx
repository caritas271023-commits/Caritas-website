import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, ImagePlus } from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';
import { useScrolledPast } from './useScrolledPast';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/products', label: 'Products' },
  { to: '/quality', label: 'Quality' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolledPast('40px');
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          className={`mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 rounded-2xl xl:gap-6 px-4 transition-all duration-500 sm:px-6 ${
            scrolled && !open
              ? 'bg-white/90 shadow-[0_10px_40px_-12px_rgba(7,20,15,0.25)] ring-1 ring-ink/5 backdrop-blur-xl'
              : 'bg-transparent'
          }`}
        >
          {/* Logo placeholder + wordmark */}
          <Link to="/" className="flex items-center gap-3">
            <div
              data-photo-slot="contain"
              className="relative flex h-9 w-20 shrink-0 items-center justify-center gap-1 rounded-lg border border-dashed border-red-400 bg-red-50 px-1.5"
              title="Yaha Company Logo ki image aani chahiye"
            >
              <ImagePlus className="h-3 w-3 shrink-0 text-red-600" />
              <span className="text-[0.5rem] font-bold leading-tight text-red-700">Logo Missing</span>
            </div>
            <div className={`hidden leading-none sm:block ${open ? 'text-white' : 'text-ink'}`}>
              <p className="font-wide text-[0.95rem] font-extrabold uppercase tracking-tight lg:max-xl:text-xs">{COMPANY_INFO.shortName}</p>
              <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.2em] opacity-70">Carisafe · Onsafe</p>
            </div>
            <span className="sr-only">Caritas Safety home page</span>
          </Link>

          {/* Desktop links */}
          <nav aria-label="Main menu" className="hidden shrink-0 items-center lg:flex min-[1400px]:gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 min-[1400px]:px-4 ${
                    isActive ? 'bg-ink text-white' : 'text-ink/75 hover:bg-ink/5 hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/contact#enquiry-form"
              className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors sm:inline-flex ${
                open ? 'border-white/30 text-white' : 'border-ink/25 text-ink hover:bg-ink hover:text-white'
              }`}
            >
              Request a Quote
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={`relative flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full lg:hidden ${
                open ? 'bg-white' : 'bg-ink'
              }`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <span className={`h-0.5 w-5 transition-transform ${open ? 'translate-y-1 rotate-45 bg-ink' : 'bg-white'}`} />
              <span className={`h-0.5 w-5 transition-transform ${open ? '-translate-y-1 -rotate-45 bg-ink' : 'bg-white'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <div
        inert={!open}
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-ink px-6 pb-10 pt-28 transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)] lg:hidden ${
          open ? '[clip-path:inset(0_0_0_0)]' : 'pointer-events-none [clip-path:inset(0_0_100%_0)]'
        }`}
      >
        <nav aria-label="Mobile menu" className="flex flex-col">
          {NAV_LINKS.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-baseline gap-4 border-b border-white/10 py-4 font-display text-4xl font-extrabold uppercase tracking-tight ${
                  isActive ? 'text-brand-400' : 'text-white'
                }`
              }
            >
              <span className="font-mono text-xs font-normal text-white/60">0{i + 1}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link
          to="/contact#enquiry-form"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-4 text-sm font-semibold text-white"
        >
          Request a Quote
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </>
  );
}
