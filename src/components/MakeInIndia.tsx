import { Img } from './Img';

/** "Make in India" strip under the certificates on the home page, with the official lion logo */
export function MakeInIndia() {
  return (
    <div data-reveal className="mt-5 overflow-hidden rounded-3xl bg-paper ring-1 ring-line">
      <div aria-hidden="true" className="flex h-1.5">
        <span className="flex-1 bg-[#ff9933]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#138808]" />
      </div>
      <div className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:gap-10 sm:p-9">
        <Img src="/images/make-in-india.webp" alt="Make in India logo" sizes="16rem" className="h-auto w-52 shrink-0 lg:w-64" />
        <div>
          <h3 className="text-3xl font-extrabold uppercase leading-none tracking-tight text-ink sm:text-4xl lg:text-5xl">Make in India</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink/70 sm:text-base">Our gloves are made at our own plant in Untva, Mehsana (Gujarat).</p>
        </div>
      </div>
    </div>
  );
}
