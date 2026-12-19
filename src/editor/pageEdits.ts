/**
 * Saved changes to a page, laid over what the code renders.
 *
 * Every element gets an id from its position ("0/3/1"), every copy of a row gets "<source id>~1". Each change also
 * remembers the original text, so if the code changes later an old edit is skipped instead of landing on the wrong spot.
 */
export type PageEdits = {
  texts: Record<string, { from: string; to: string }>;
  images: Record<string, { from: string; to: string }>;
  /** copies of rows / cards, in the order they were made */
  dups: { src: string; id: string; sig: string }[];
  /** removed rows / cards: id -> start of the original text */
  hidden: Record<string, string>;
};

export type TextUnit = { id: string; el: Element; nodes: Text[]; from: string; lead: string; trail: string };

/** things that can be copied or removed as a whole */
export const ITEM = 'li, tbody tr, article, figure, dl > div, [data-edit-item]';
/** photos, and the red "photo missing" boxes */
export const PHOTO = 'img, [data-photo-slot]';
export const SKIP = '[data-no-edit]';

const sig = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);

export class PageModel {
  ids = new Map<Element, string>();
  els = new Map<string, Element>();
  units = new Map<string, TextUnit>();
  sigs = new Map<string, string>();
  photos = new Map<string, string>();

  constructor(public root: Element) {
    this.scan(root, '0');
  }

  private scan(el: Element, id: string) {
    if (el.matches(SKIP)) return;
    this.ids.set(el, id);
    this.els.set(id, el);
    if (el.matches(ITEM)) this.sigs.set(id, sig(el));
    if (el.matches(PHOTO)) this.photos.set(id, el.getAttribute('src') ?? '');
    if (el instanceof SVGElement) return;

    let group: Text[] = [];
    let g = 0;
    const flush = () => {
      const full = group.map((n) => n.data).join('');
      const from = full.trim();
      if (from) {
        const uid = `${id}:${g++}`;
        this.units.set(uid, {
          id: uid,
          el,
          nodes: group,
          from,
          lead: full.slice(0, full.indexOf(from)),
          trail: full.slice(full.indexOf(from) + from.length),
        });
      }
      group = [];
    };
    let i = 0;
    for (const n of Array.from(el.childNodes)) {
      if (n instanceof Text) group.push(n);
      else if (n instanceof Element) {
        flush();
        this.scan(n, `${id}/${i++}`);
      }
    }
    flush();
  }

  /** copy a row right below itself; only valid while text nodes are still plain (not yet editable) */
  clone(srcId: string, id: string) {
    const src = this.els.get(srcId);
    if (!src) return;
    const copy = src.cloneNode(true) as HTMLElement;
    if (copy.matches('[data-reveal]')) copy.removeAttribute('style');
    src.after(copy);
    const re = (old: string) => id + old.slice(srcId.length);
    const walk = (a: Element, b: Element) => {
      const old = this.ids.get(a);
      if (old === undefined) return;
      const nid = re(old);
      this.ids.set(b, nid);
      this.els.set(nid, b);
      if (this.sigs.has(old)) this.sigs.set(nid, this.sigs.get(old)!);
      if (this.photos.has(old)) this.photos.set(nid, this.photos.get(old)!);
      const bn = Array.from(b.childNodes);
      const an = Array.from(a.childNodes);
      for (const u of Array.from(this.units.values())) {
        if (u.el !== a) continue;
        const uid = re(u.id);
        this.units.set(uid, { ...u, id: uid, el: b, nodes: u.nodes.map((t) => bn[an.indexOf(t)] as Text) });
      }
      an.forEach((n, i) => n instanceof Element && walk(n, bn[i] as Element));
    };
    walk(src, copy);
  }

  setPhoto(id: string, to: string) {
    const el = this.els.get(id);
    if (el instanceof HTMLImageElement) el.src = to;
    else if (el instanceof HTMLElement) {
      el.querySelector(':scope > [data-slot-photo]')?.remove();
      el.style.borderColor = to ? 'transparent' : '';
      if (!to) return;
      const img = document.createElement('img');
      img.src = to;
      img.alt = '';
      img.dataset.slotPhoto = '';
      img.className = 'absolute inset-0 h-full w-full rounded-[inherit] object-cover';
      el.append(img);
    }
  }

  apply(e: PageEdits) {
    const stale: string[] = [];
    for (const d of e.dups) {
      if (this.sigs.get(d.src) === d.sig) this.clone(d.src, d.id);
      else stale.push(d.id);
    }
    for (const [id, t] of Object.entries(e.texts)) {
      const u = this.units.get(id);
      if (!u || u.from !== t.from) {
        stale.push(id);
        continue;
      }
      u.nodes.forEach((n, i) => (n.data = i === 0 ? u.lead + t.to + u.trail : ''));
    }
    for (const [id, p] of Object.entries(e.images)) {
      if (this.photos.get(id) === p.from) this.setPhoto(id, p.to);
      else stale.push(id);
    }
    for (const [id, s] of Object.entries(e.hidden)) {
      const el = this.els.get(id);
      if (el instanceof HTMLElement && this.sigs.get(id) === s) el.style.display = 'none';
      else stale.push(id);
    }
    if (stale.length) console.warn('Page edits skipped because the page code changed:', stale);
  }
}
