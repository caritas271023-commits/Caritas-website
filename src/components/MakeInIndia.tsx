import { Hand } from 'lucide-react';

/** Our own "Make in India" sign: a gear in the flag colours around a gloved hand. It is not the government's lion logo. */
export function MakeInIndia() {
  return (
    <div data-reveal className="mt-5 overflow-hidden rounded-3xl bg-paper ring-1 ring-line">
      <div aria-hidden="true" className="flex h-1.5">
        <span className="flex-1 bg-[#ff9933]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#138808]" />
      </div>
      <div className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:gap-9 sm:p-9">
        <div aria-hidden="true" className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
            <defs>
              <linearGradient id="mii" x1="0" y1="0" x2="0" y2="1">
                <stop offset=".42" stopColor="#ff9933" />
                <stop offset=".58" stopColor="#138808" />
              </linearGradient>
            </defs>
            {/* 12 teeth, then the ring */}
            <circle cx="50" cy="50" r="43" stroke="url(#mii)" strokeWidth="12" pathLength="24" strokeDasharray="1 1" strokeDashoffset=".5" />
            <circle cx="50" cy="50" r="35" stroke="url(#mii)" strokeWidth="9" fill="#fff" />
          </svg>
          <Hand className="absolute inset-0 m-auto h-9 w-9 text-ink sm:h-11 sm:w-11" strokeWidth={1.6} />
        </div>
        <div>
          <h3 className="text-3xl font-extrabold uppercase leading-none tracking-tight text-ink sm:text-5xl">Make in India</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink/70 sm:text-base">Our gloves are made at our own plant in Untva, Mehsana (Gujarat).</p>
        </div>
      </div>
    </div>
  );
}
