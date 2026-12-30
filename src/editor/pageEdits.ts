import { photoAttrs } from '../data/photos';

/**
 * Saved changes to the website, laid over what the code renders.
 *
 * Every element gets an id from its position ("0/3/1"), every copy gets "<source id>~1". Each change also remembers
 * the original text, so if the code changes later an old edit is skipped instead of landing on the wrong spot.
 */
export type ImageEdit = {
  from: string;
  to: string;
  /** width on the page, e.g. "60%" */
  w?: string;
  /** box shape (width / height) */
  ratio?: number;
};
export type PageEdits = {
  texts: Record<string, { from: string; to: string }>;
  images: Record<string, ImageEdit>;
  links: Record<string, { from: string; to: string }>;
  /** copies, in the order they were made */
  dups: { src: string; id: string; sig: string }[];
  /** deleted parts: id -> start of the original text */
  hidden: Record<string, string>;
  /** parent id -> ids of its children in their new order */
  order: Record<string, string[]>;
};
/** one entry per page ("/about"), plus "nav" and "footer" */
export type SiteEdits = Record<string, PageEdits>;

export const emptyEdits = (): PageEdits => ({ texts: {}, images: {}, links: {}, dups: [], hidden: {}, order: {} });

export type TextUnit = {
  id: string;
  el: Element;
  nodes: Text[];
  from: string;
  lead: string;
  trail: string;
  /** headings animated letter by letter / word by word are edited as one text */
  whole?: 'char' | 'word';
};

/** photos, and the red "photo missing" boxes */
const PHOTO = 'img, [data-photo-slot]';
const SKIP = '[data-no-edit], [data-mirror], .sr-only, .or-arrow';
/** parts with their own insides: can be moved or deleted as a whole only */
const OPAQUE = 'svg, canvas, video, iframe, select, textarea, input';

/** new photos that are not on the website yet: path -> local data URL */
export const previews = new Map<string, string>();

const sig = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
/** is anything left to see in here? empty boxes and thin lines do not count */
const shows = (el: Element): boolean =>
  (el as HTMLElement).style.display !== 'none' &&
  (el.matches(`${PHOTO}, ${OPAQUE}`) ||
    Array.from(el.childNodes).some((n) => (n instanceof Element ? shows(n) : n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim())));
/** the big product name fills the screen: a longer name gets smaller letters, so it is never cut off */
export const fitName = (u: TextUnit, to: string) => (u.whole === 'char' && to.length > u.from.length ? `${u.from.length / to.length}em` : '');
const wholeText = (el: Element, whole: 'char' | 'word') =>
  Array.from(el.children, (c) => c.textContent ?? '').join(whole === 'word' ? ' ' : '');

export class PageModel {
  ids = new Map<Element, string>();
  els = new Map<string, HTMLElement>();
  units = new Map<string, TextUnit>();
  /** editable field -> the text it stands for (only while editing) */
  fields = new Map<Element, TextUnit>();
  sigs = new Map<string, string>();
  photos = new Map<string, string>();

  constructor(
    public region: string,
    public root: Element,
  ) {
    this.scan(root, '0');
  }

  private scan(el: Element, id: string) {
    if (el.matches(SKIP)) return;
    this.ids.set(el, id);
    this.els.set(id, el as HTMLElement);
    this.sigs.set(id, sig(el));
    if (el.matches(PHOTO)) {
      this.photos.set(id, el.getAttribute('src') ?? '');
      return;
    }
    if (el.matches(OPAQUE)) return;
    const whole = (el as HTMLElement).dataset.editWhole as TextUnit['whole'];
    if (whole) {
      this.units.set(`${id}:0`, { id: `${id}:0`, el, nodes: [], from: wholeText(el, whole), lead: '', trail: '', whole });
      return;
    }

    let group: Text[] = [];
    let g = 0;
    const flush = () => {
      const full = group.map((n) => n.data).join('');
      const from = full.trim();
      if (from) {
        const uid = `${id}:${g++}`;
        const at = full.indexOf(from);
        this.units.set(uid, { id: uid, el, nodes: group, from, lead: full.slice(0, at), trail: full.slice(at + from.length) });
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

  private clone(srcId: string, id: string) {
    const src = this.els.get(srcId)!;
    const copy = src.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    src.after(copy);
    const re = (old: string) => id + old.slice(srcId.length);
    const walk = (a: Element, b: Element) => {
      const old = this.ids.get(a);
      if (old === undefined) return;
      const nid = re(old);
      this.ids.set(b, nid);
      this.els.set(nid, b as HTMLElement);
      this.sigs.set(nid, this.sigs.get(old)!);
      if (this.photos.has(old)) this.photos.set(nid, this.photos.get(old)!);
      const an = Array.from(a.childNodes);
      const bn = Array.from(b.childNodes);
      for (const u of Array.from(this.units.values())) {
        if (u.el !== a) continue;
        this.units.set(re(u.id), { ...u, id: re(u.id), el: b, nodes: u.nodes.map((t) => bn[an.indexOf(t)] as Text) });
      }
      an.forEach((n, i) => n instanceof Element && walk(n, bn[i] as Element));
    };
    walk(src, copy);
  }

  private setText(u: TextUnit, to: string) {
    if (u.whole) {
      const piece = u.el.firstElementChild;
      if (!piece) return;
      u.el.replaceChildren(
        ...(u.whole === 'word' ? to.split(' ') : Array.from(to)).map((part) => {
          const c = piece.cloneNode(true) as Element;
          (c.firstElementChild ?? c).textContent = part === ' ' ? '\u00a0' : part;
          if (fitName(u, to)) (c as HTMLElement).style.fontSize = fitName(u, to);
          return c;
        }),
      );
    } else u.nodes.forEach((n, i) => (n.data = i === 0 ? u.lead + to + u.trail : ''));
  }

  private setPhoto(id: string, e: ImageEdit, onError?: (img: HTMLImageElement) => void) {
    const el = this.els.get(id)!;
    const src = previews.get(e.to) ?? e.to;
    if (e.to !== e.from) {
      let img = el as HTMLImageElement;
      if (!(el instanceof HTMLImageElement)) {
        for (const c of Array.from(el.children) as HTMLElement[]) c.style.visibility = 'hidden';
        el.style.borderColor = 'transparent';
        el.style.background = 'none';
        img = document.createElement('img');
        img.alt = '';
        img.className = `absolute inset-0 h-full w-full rounded-[inherit] ${el.dataset.photoSlot === 'contain' ? 'object-contain' : 'object-cover'}`;
        el.append(img);
      } else if (el.nextElementSibling instanceof HTMLVideoElement) el.nextElementSibling.style.display = 'none'; // hero film over its still
      const film = el.parentElement?.querySelector<HTMLElement>(':scope > video[data-over-photo]');
      if (film) film.style.display = 'none'; // the client's own photo wins over our film
      if (img.dataset.photoClass) img.className = img.dataset.photoClass; // a photo fills the box, a cut-out glove stands in it
      const small = photoAttrs(e.to, img.sizes.replace(/^auto, /, '') || '92vw', img.loading === 'lazy');
      for (const [name, value] of [['width', small.width], ['height', small.height], ['sizes', small.sizes], ['srcset', small.srcSet]] as const) {
        if (value) img.setAttribute(name, String(value));
        else img.removeAttribute(name);
      }
      if (onError) img.addEventListener('error', () => onError(img), { once: true });
      img.src = src;
    }
    if (e.w) {
      el.style.width = e.w;
      el.style.maxWidth = '100%';
      if (el.classList.contains('w-auto')) el.style.height = 'auto';
      else el.style.marginInline = 'auto';
    }
    if (e.ratio) {
      el.style.aspectRatio = String(e.ratio);
      el.style.height = 'auto';
    }
  }

  private reorder(list: string[]) {
    const els = list.map((id) => this.els.get(id)).filter((el): el is HTMLElement => !!el);
    const parent = els[0]?.parentElement;
    if (!parent || els.some((el) => el.parentElement !== parent)) return;
    const spots = Array.from(parent.children)
      .filter((c) => els.includes(c as HTMLElement))
      .map((c) => {
        const mark = document.createComment('');
        c.before(mark);
        return mark;
      });
    spots.forEach((m, i) => m.replaceWith(els[i]));
  }

  /** children of `el` that can be moved around, in their present order */
  siblings(el: Element) {
    return Array.from(el.parentElement?.children ?? []).filter((c) => this.ids.has(c)) as HTMLElement[];
  }

  /** visitors: deleted links lead nowhere, and a card with nothing left inside goes away completely */
  private closeLinks(el: HTMLElement) {
    const off = (a: HTMLAnchorElement) => {
      a.removeAttribute('href');
      a.setAttribute('role', 'presentation');
    };
    for (const a of [el, ...Array.from(el.querySelectorAll('a'))]) if (a instanceof HTMLAnchorElement) off(a);
    const card = el.parentElement?.closest('a');
    if (!card || !this.root.contains(card)) return;
    if (Array.from(card.children).every((c) => (c as HTMLElement).style.display === 'none')) {
      card.style.display = 'none';
      off(card);
    }
  }

  apply(e: PageEdits | undefined, onError?: (img: HTMLImageElement) => void, editing = false) {
    if (e) {
      const stale: string[] = [];
      for (const d of e.dups) {
        if (this.sigs.get(d.src) === d.sig) this.clone(d.src, d.id);
        else stale.push(d.id);
      }
      for (const [id, t] of Object.entries(e.texts)) {
        const u = this.units.get(id);
        if (u?.from === t.from) this.setText(u, t.to);
        else stale.push(id);
      }
      for (const [id, p] of Object.entries(e.images)) {
        if (this.photos.get(id) === p.from) this.setPhoto(id, p, onError);
        else stale.push(id);
      }
      for (const [id, l] of Object.entries(e.links)) {
        const el = this.els.get(id);
        if (el?.getAttribute('href') === l.from) {
          el.setAttribute('href', l.to);
          el.dataset.editedLink = '';
        } else stale.push(id);
      }
      for (const [id, s] of Object.entries(e.hidden)) {
        if (this.sigs.get(id) === s) {
          const el = this.els.get(id)!;
          el.style.display = 'none';
          if (!editing) {
            this.closeLinks(el);
            // a section left with nothing to show is hidden as well, so no empty band stays on the page
            const section = el.parentElement?.closest('section');
            if (section && !shows(section)) section.style.display = 'none';
          }
        }
        else stale.push(id);
      }
      Object.values(e.order).forEach((l) => this.reorder(l));
      if (stale.length) console.warn(`Edits skipped on ${this.region} because the page code changed:`, stale);
    }
    this.mirror();
  }

  /** the moving ticker shows its items twice; the second half always repeats the first */
  mirror() {
    for (const box of Array.from(this.root.querySelectorAll('[data-mirror-box]'))) {
      box.querySelectorAll(':scope > [data-mirror]').forEach((m) => m.remove());
      for (const c of Array.from(box.children)) {
        const m = c.cloneNode(true) as HTMLElement;
        m.dataset.mirror = '';
        for (const s of [m, ...Array.from(m.querySelectorAll('[data-pe-selected]'))]) s.removeAttribute('data-pe-selected');
        m.setAttribute('aria-hidden', 'true');
        m.querySelectorAll('.pe-text').forEach((f) => f.replaceWith(f.textContent ?? ''));
        box.append(m);
      }
    }
  }

  /** put an editable field in place of every text */
  makeEditable() {
    for (const u of this.units.values()) {
      const span = document.createElement('span');
      span.className = 'pe-text';
      span.spellcheck = false;
      if (u.whole) {
        span.textContent = wholeText(u.el, u.whole).replace(/\u00a0/g, ' ');
        span.style.fontSize = fitName(u, span.textContent);
        u.el.replaceChildren(span);
      } else {
        span.textContent = u.nodes.map((n) => n.data).join('').trim();
        u.nodes[0].before(u.lead, span, u.trail);
        u.nodes.forEach((n) => (n.data = ''));
      }
      this.fields.set(span, u);
      // menu links keep working as links until "Edit text" is pressed
      if (!(this.region === 'nav' && span.closest('a'))) this.unlock(span);
    }
  }
  unlock(span: HTMLElement) {
    span.setAttribute('contenteditable', 'plaintext-only');
    if (!span.isContentEditable) span.contentEditable = 'true';
  }
}
