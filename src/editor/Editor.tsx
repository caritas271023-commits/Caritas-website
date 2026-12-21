import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Fingerprint,
  ImageUp,
  Link2,
  LogOut,
  Maximize2,
  PanelTop,
  Pencil,
  RotateCcw,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { call } from './api';
import { emptyEdits, previews, type PageEdits, type PageModel, type SiteEdits, type TextUnit, fitName } from './pageEdits';
import { FingerprintDialog } from './FingerprintDialog';
import { PhotoDialog } from './PhotoDialog';
import { copy, type Session } from './SiteEditor';

type Props = {
  session: Session;
  draft: RefObject<SiteEdits>;
  models: Map<string, PageModel>;
  round: number;
  redraw: () => void;
  onExit: (saved: SiteEdits) => void;
};
type Target = { region: string; id: string };

const PAGE_NAMES: Record<string, string> = { '/': 'Home', '/about': 'About Us', '/products': 'Products', '/quality': 'Quality', '/certificates': 'Certificates', '/contact': 'Contact' };
/** clicking a text selects the whole row / card it sits in */
const ITEM = 'li, tr, figure, dl > div';
/** cannot be copied: they only work once */
const ONCE = 'canvas, video, iframe, form, [data-no-edit]';

const isPart = (id: string) => id.split('/').length > 2; // deeper than the page itself
const sectionOf = (id: string) => id.split('/').slice(0, 3).join('/');

/** photo path on the website = fingerprint of its content (the server works it out the same way) */
async function addPreview(dataUrl: string) {
  const [, type, b64] = /^data:image\/(\w+);base64,(.*)$/.exec(dataUrl)!;
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
  const path = `/images/edited/${hash.slice(0, 16)}.${type === 'jpeg' ? 'jpg' : type}`;
  previews.set(path, dataUrl);
  return path;
}

export default function Editor({ session, draft, models, round, redraw, onExit }: Props) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const saved = useRef({ json: JSON.stringify(session.edits), version: session.version });
  const uploaded = useRef(new Map<string, string>());
  const sources = useRef(new Map<string, string>()); // cropped photo -> the full photo it was cut from
  const history = useRef<{ path: string; edits: SiteEdits }[]>([]);
  const beforeTyping = useRef<SiteEdits | null>(null);
  const [steps, setSteps] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const [selected, setSelected] = useState<Target | null>(null);
  const [photo, setPhoto] = useState<Target | null>(null);
  const [devices, setDevices] = useState(false);
  const closeDevices = useCallback(() => setDevices(false), []);
  const [linkText, setLinkText] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setDirty(JSON.stringify(draft.current) !== saved.current.json);
    setSteps(history.current.length);
    setNote(null);
  }, [draft]);
  const pageOf = (region: string): PageEdits => (draft.current[region] ??= emptyEdits());

  /** every change except typing: remember the state before it, change the edits, draw the page again */
  const change = (region: string, fn: (e: PageEdits) => void) => {
    history.current.push({ path: pathname, edits: copy(draft.current) });
    fn(pageOf(region));
    refresh();
    redraw();
  };
  const undo = () => {
    const last = history.current.pop();
    if (!last) return;
    draft.current = last.edits;
    beforeTyping.current = null;
    setSelected(null);
    if (last.path !== pathname) navigate(last.path);
    refresh();
    redraw();
  };

  const locate = useCallback(
    (t: Target | null) => {
      const model = t && models.get(t.region);
      const el = model && t && model.els.get(t.id);
      return model && el ? { model, el } : null;
    },
    [models],
  );

  useEffect(() => {
    document.documentElement.classList.add('site-editing');
    return () => document.documentElement.classList.remove('site-editing');
  }, []);
  // a new page: what was selected on the old one is gone, but a menu link stays selected
  useEffect(() => setSelected((s) => (s?.region.startsWith('/') ? null : s)), [pathname]);
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [round]);

  // frame around the selected part
  useEffect(() => {
    setLinkText(null);
    const el = locate(selected)?.el;
    el?.setAttribute('data-pe-selected', '');
    return () => el?.removeAttribute('data-pe-selected');
  }, [selected, round, locate]);

  useEffect(() => {
    const regionOf = (t: Element) => models.get(t.closest<HTMLElement>('[data-edit-region]')?.dataset.editRegion ?? '');
    const field = (e: Event): { model: PageModel; span: HTMLElement; unit: TextUnit } | null => {
      const span = e.target instanceof Element ? e.target.closest<HTMLElement>('.pe-text') : null;
      const model = span && regionOf(span);
      const unit = span && model?.fields.get(span);
      return span && model && unit ? { model, span, unit } : null;
    };

    const onFocus = (e: Event) => {
      if (field(e)) beforeTyping.current = copy(draft.current);
    };
    const onInput = (e: Event) => {
      const f = field(e);
      if (!f) return;
      if (beforeTyping.current) {
        history.current.push({ path: window.location.pathname, edits: beforeTyping.current });
        beforeTyping.current = null;
      }
      const to = (f.span.textContent ?? '').replace(/\s+/g, ' ').trim();
      const page = (draft.current[f.model.region] ??= emptyEdits());
      const set = (u: TextUnit) => {
        if (to === u.from) delete page.texts[u.id];
        else page.texts[u.id] = { from: u.from, to };
      };
      set(f.unit);
      f.span.style.fontSize = fitName(f.unit, to);
      // the menu exists twice (computer and phone): keep both the same
      if (f.model.region === 'nav') {
        for (const [span, u] of f.model.fields) {
          if (u === f.unit || u.from !== f.unit.from) continue;
          set(u);
          span.textContent = to;
        }
      }
      f.model.mirror();
      refresh();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const f = field(e);
      if (!f) return;
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        f.span.blur();
      } else if (e.key === ' ' && f.span.closest('button')) {
        e.preventDefault(); // a space would otherwise press the button
        document.execCommand('insertText', false, ' ');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' && field(e)?.span.closest('button')) e.preventDefault();
    };
    const onPaste = (e: ClipboardEvent) => {
      if (!field(e)) return;
      e.preventDefault();
      document.execCommand('insertText', false, (e.clipboardData?.getData('text/plain') ?? '').replace(/\s+/g, ' '));
    };
    const noDrag = (e: Event) => {
      if (e.target instanceof Node && regionOf(e.target instanceof Element ? e.target : e.target.parentElement!)) e.preventDefault();
    };

    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      const model = regionOf(t);
      if (!model) return;
      const span = t.closest<HTMLElement>('.pe-text');

      // the menu still takes you to the other pages
      const inMenu = model.region === 'nav' && !span?.isContentEditable && !t.closest('[data-photo-slot]');
      if (!inMenu) {
        e.preventDefault();
        e.stopPropagation();
      }

      const pick = (el: Element | null | undefined) => {
        while (el && !model.ids.has(el)) el = el.parentElement;
        const id = el && model.ids.get(el);
        if (id && (isPart(id) || model.photos.has(id))) setSelected({ region: model.region, id });
        else setSelected(null);
        return id;
      };
      if (span) {
        const owner = model.fields.get(span)?.el;
        pick(inMenu ? span.closest('a') ?? owner : owner?.closest(ITEM) ?? owner);
        return;
      }
      // a photo can lie under a shadow or under the hero film
      const hit = document
        .elementsFromPoint(e.clientX, e.clientY)
        .map((el) => (el instanceof HTMLVideoElement ? el.previousElementSibling! : el.closest('[data-photo-slot]') ?? el))
        .find((el) => model.photos.has(model.ids.get(el) ?? ''));
      const id = pick(hit ?? t);
      if (hit && id) setPhoto({ region: model.region, id });
    };

    document.addEventListener('focusin', onFocus);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('paste', onPaste);
    document.addEventListener('dragstart', noDrag);
    document.addEventListener('drop', noDrag);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('input', onInput);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('dragstart', noDrag);
      document.removeEventListener('drop', noDrag);
      document.removeEventListener('click', onClick, true);
    };
  }, [models, draft, refresh]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  /* ---------- actions on the selected part ---------- */

  const sel = locate(selected);
  const bigger = () => {
    if (!sel || !selected) return null;
    const a = sel.el.getBoundingClientRect();
    for (let p = sel.el.parentElement; p; p = p.parentElement) {
      const id = sel.model.ids.get(p);
      if (!id || !isPart(id)) return null;
      const b = p.getBoundingClientRect();
      if (Math.abs(a.width - b.width) + Math.abs(a.height - b.height) > 2) return id;
    }
    return null;
  };
  const visible = (el: HTMLElement) => el.style.display !== 'none';

  const move = (step: 1 | -1) => {
    if (!sel || !selected) return;
    const all = sel.model.siblings(sel.el);
    const shown = all.filter(visible);
    const other = shown[shown.indexOf(sel.el) + step];
    const parent = sel.model.ids.get(sel.el.parentElement!);
    if (!other || !parent) return;
    const order = all.map((el) => sel.model.ids.get(el)!);
    const [i, j] = [all.indexOf(sel.el), all.indexOf(other)];
    order.splice(i, 1);
    order.splice(j, 0, selected.id);
    change(selected.region, (e) => (e.order[parent] = order));
    scrollToSelected(selected);
  };
  const scrollToSelected = (t: Target) =>
    requestAnimationFrame(() => requestAnimationFrame(() => locate(t)?.el.scrollIntoView({ block: 'center', behavior: 'smooth' })));

  const duplicate = () => {
    if (!sel || !selected) return;
    const src = selected.id;
    let n = 1;
    while (sel.model.els.has(`${src}~${n}`)) n++;
    const id = `${src}~${n}`;
    const inside = (k: string) => k === src || k.startsWith(`${src}/`) || k.startsWith(`${src}:`);
    const re = (k: string) => id + k.slice(src.length);
    change(selected.region, (e) => {
      e.dups.push({ src, id, sig: sel.model.sigs.get(src)! });
      for (const part of [e.texts, e.images, e.links, e.hidden] as Record<string, unknown>[])
        for (const k of Object.keys(part)) if (inside(k)) part[re(k)] = copy(part[k]);
      for (const [k, list] of Object.entries(e.order)) {
        if (inside(k)) e.order[re(k)] = list.map(re);
        else if (list.includes(src)) list.splice(list.indexOf(src) + 1, 0, id);
      }
    });
    setSelected({ region: selected.region, id });
    scrollToSelected({ region: selected.region, id });
  };
  const remove = () => {
    if (!sel || !selected) return;
    change(selected.region, (e) => (e.hidden[selected.id] = sel.model.sigs.get(selected.id)!));
    setSelected(null);
    setNote({ text: 'Deleted. Press Undo to bring it back' });
  };

  const link = sel?.el.closest<HTMLAnchorElement>('a') ?? (sel?.el.querySelectorAll('a').length === 1 ? sel.el.querySelector('a') : null);
  const linkId = link && sel?.model.ids.get(link);
  const saveLink = () => {
    if (!link || !linkId || !selected || linkText === null) return;
    let to = linkText.trim();
    if (!to) return setLinkText(null);
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(to)) to = `mailto:${to}`;
    else if (/^\+?[\d\s-]{7,}$/.test(to)) to = `tel:${to.replace(/[\s-]/g, '')}`;
    else if (!/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(to)) to = `https://${to}`;
    const model = sel!.model;
    const now = link.getAttribute('href') ?? '';
    change(selected.region, (e) => {
      // both menus (computer and phone) again change together
      const ids = selected.region !== 'nav' ? [linkId] : [...model.els].filter(([, el]) => el.getAttribute('href') === now && el.textContent?.includes(link.textContent ?? '')).map(([id]) => id);
      for (const id of ids) {
        const from = e.links[id]?.from ?? model.els.get(id)?.getAttribute('href') ?? '';
        if (from === to) delete e.links[id];
        else e.links[id] = { from, to };
      }
    });
    setLinkText(null);
  };
  const editMenuText = () => {
    if (!sel) return;
    const span = [...sel.model.fields.keys()].find((s) => sel.el.contains(s) && s.getClientRects().length) as HTMLElement | undefined;
    if (!span) return;
    sel.model.unlock(span);
    span.focus();
    getSelection()?.selectAllChildren(span);
  };

  /* ---------- save / exit ---------- */

  const save = async () => {
    setNote(null);
    try {
      const edits = copy(draft.current);
      const used = new Set(Object.values(edits).flatMap((p) => Object.values(p.images).map((i) => i.to)));
      const photos = [...used].filter((p) => previews.has(p));
      let i = 0;
      for (const path of photos) {
        i++;
        if (uploaded.current.has(path)) continue;
        setBusy(`Photo ${i} of ${photos.length}…`);
        const r = await call<{ path: string; blob: string }>({ action: 'image', data: previews.get(path) }, session.token);
        if (r.path !== path) throw new Error('A photo did not arrive correctly. Please try again');
        uploaded.current.set(path, r.blob);
      }
      setBusy('Saving…');
      const { version } = await call<{ version: string }>(
        { action: 'save', edits, version: saved.current.version, images: photos.map((path) => ({ path, blob: uploaded.current.get(path) })) },
        session.token,
      );
      saved.current = { json: JSON.stringify(edits), version };
      setDirty(JSON.stringify(draft.current) !== saved.current.json);
      setNote({ text: import.meta.env.DEV ? 'Saved in the project files' : 'Saved. Visitors will see it in about 1–2 minutes' });
    } catch (e) {
      setNote({ text: `Not saved. ${(e as Error).message}`, bad: true });
    }
    setBusy('');
  };
  const exit = () => {
    if (dirty && !window.confirm('Your last changes are not saved. Exit without saving?')) return;
    onExit(JSON.parse(saved.current.json));
  };

  /* ---------- screen ---------- */

  const photoAt = locate(photo);
  const isPage = !!selected?.region.startsWith('/');
  const section = isPage && selected ? sectionOf(selected.id) : null;
  const up = bigger();
  const what = !sel || !selected ? '' : selected.id === section ? 'Section' : sel.model.photos.has(selected.id) ? 'Photo' : sel.el.matches('tr') ? 'Table row' : sel.el.matches('li') ? 'List item' : sel.el.matches('a, button') ? 'Button' : sel.el.matches('p, h1, h2, h3, h4, span, dd, dt, td, th, label') ? 'Text' : 'Block';
  const btn = 'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors disabled:opacity-35 sm:px-4';
  const Tool = ({ onClick, children, label, danger, disabled }: { onClick: () => void; children: ReactNode; label: string; danger?: boolean; disabled?: boolean }) => (
    <button
      type="button"
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold hover:bg-white/15 disabled:opacity-30 ${danger ? 'text-red-300' : ''}`}
    >
      {children}
      {label}
    </button>
  );

  return createPortal(
    <div data-pe-ui className="font-sans">
      <div className="fixed inset-x-0 top-0 z-[60] flex h-16 items-center gap-1.5 bg-ink px-3 text-white shadow-2xl sm:gap-2 sm:px-8" role="toolbar" aria-label="Page editor">
        <div className="mr-auto min-w-0">
          <p className="truncate text-sm font-bold">Edit: {PAGE_NAMES[pathname] ?? pathname}</p>
          <p className={`text-[0.6875rem] leading-tight sm:text-xs ${note?.bad ? 'font-semibold text-red-400' : note ? 'text-brand-300' : 'text-white/60'}`} role="status">
            {note?.text ?? (dirty ? 'You have unsaved changes' : 'Click any text or photo')}
          </p>
        </div>
        <button type="button" onClick={undo} disabled={!steps || !!busy} className={`${btn} bg-white/10 hover:bg-white/20`} aria-label="Undo">
          <Undo2 className="h-4 w-4" /> <span className="hidden md:inline">Undo</span>
        </button>
        <button
          type="button"
          onClick={() => {
            change(pathname, () => delete draft.current[pathname]);
            setSelected(null);
            setNote({ text: 'This page is back to the original. Undo is possible' });
          }}
          disabled={!!busy || !draft.current[pathname]}
          className={`${btn} text-white/70 hover:bg-white/10 max-lg:hidden`}
        >
          <RotateCcw className="h-4 w-4" /> Reset page
        </button>
        <button type="button" onClick={() => setDevices(true)} disabled={!!busy} className={`${btn} text-white/70 hover:bg-white/10`} aria-label="Fingerprints" title="Fingerprints">
          <Fingerprint className="h-4 w-4" /> <span className="hidden xl:inline">Fingerprint</span>
        </button>
        <button type="button" onClick={exit} disabled={!!busy} className={`${btn} bg-white/10 hover:bg-white/20`}>
          <LogOut className="h-4 w-4" /> Exit
        </button>
        <button type="button" onClick={save} disabled={!!busy || !dirty} className={`${btn} bg-brand-500 hover:bg-brand-400 sm:px-6`}>
          <Check className="h-4 w-4" /> {busy || 'Save'}
        </button>
      </div>

      {sel && selected && (
        <div
          className="fixed inset-x-2 bottom-4 z-[60] mx-auto flex w-fit flex-wrap items-center justify-center gap-0.5 rounded-3xl bg-ink px-2 py-1.5 text-white shadow-2xl ring-1 ring-white/25"
          role="toolbar"
          aria-label="Selected part"
        >
          {linkText !== null ? (
            <form
              className="flex items-center gap-1.5 p-1"
              onSubmit={(e) => {
                e.preventDefault();
                saveLink();
              }}
            >
              <input
                autoFocus
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                aria-label="Link address"
                placeholder="/contact or https://…"
                className="w-[min(60vw,22rem)] rounded-full bg-white/10 px-4 py-2 text-sm outline-none ring-1 ring-white/20 focus:ring-brand-400"
              />
              <button type="submit" className={`${btn} bg-brand-500`}>
                OK
              </button>
              <button type="button" onClick={() => setLinkText(null)} aria-label="Cancel" className="rounded-full p-2 hover:bg-white/15">
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <>
              <span className="px-3 text-xs font-bold text-amber-400">{what}</span>
              <Tool label="Select bigger" disabled={!up} onClick={() => up && setSelected({ ...selected, id: up })}>
                <Maximize2 className="h-3.5 w-3.5" />
              </Tool>
              {section && section !== selected.id && (
                <Tool label="Whole section" onClick={() => setSelected({ ...selected, id: section })}>
                  <PanelTop className="h-3.5 w-3.5" />
                </Tool>
              )}
              {sel.model.photos.has(selected.id) && (
                <Tool label="Edit photo" onClick={() => setPhoto(selected)}>
                  <ImageUp className="h-3.5 w-3.5" />
                </Tool>
              )}
              {selected.region === 'nav' && sel.el.matches('a') && (
                <Tool label="Edit text" onClick={editMenuText}>
                  <Pencil className="h-3.5 w-3.5" />
                </Tool>
              )}
              {linkId && (
                <Tool label="Link" onClick={() => setLinkText(link!.getAttribute('href') ?? '')}>
                  <Link2 className="h-3.5 w-3.5" />
                </Tool>
              )}
              {isPage && link && /^\/(?!docs\/)/.test(link.getAttribute('href') ?? '') && (
                <Tool label="Open page" onClick={() => navigate(link.getAttribute('href')!)}>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Tool>
              )}
              <Tool label="Up" onClick={() => move(-1)} disabled={sel.model.siblings(sel.el).filter(visible)[0] === sel.el}>
                <ArrowUp className="h-3.5 w-3.5" />
              </Tool>
              <Tool label="Down" onClick={() => move(1)} disabled={sel.model.siblings(sel.el).filter(visible).slice(-1)[0] === sel.el}>
                <ArrowDown className="h-3.5 w-3.5" />
              </Tool>
              <Tool label="Copy" onClick={duplicate} disabled={sel.el.matches(ONCE) || !!sel.el.querySelector(ONCE)}>
                <Copy className="h-3.5 w-3.5" />
              </Tool>
              <Tool label={selected.id === section ? 'Delete section' : 'Delete'} onClick={remove} danger>
                <Trash2 className="h-3.5 w-3.5" />
              </Tool>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="rounded-full p-2 hover:bg-white/15">
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}

      {devices && <FingerprintDialog token={session.token} onClose={closeDevices} />}
      {photo && photoAt && (
        <PhotoDialog
          el={photoAt.el}
          original={photoAt.model.photos.get(photo.id)!}
          edit={draft.current[photo.region]?.images[photo.id]}
          source={(path) => sources.current.get(path) ?? previews.get(path) ?? path}
          onClose={() => setPhoto(null)}
          onReset={() => {
            change(photo.region, (e) => delete e.images[photo.id]);
            setPhoto(null);
          }}
          onApply={async (r) => {
            const from = photoAt.model.photos.get(photo.id)!;
            let to = draft.current[photo.region]?.images[photo.id]?.to ?? from;
            if (r.file) {
              to = await addPreview(r.file);
              sources.current.set(to, r.source);
            }
            change(photo.region, (e) => (e.images[photo.id] = { from, to, ...(r.w && { w: r.w }), ...(r.ratio && { ratio: r.ratio }) }));
            setPhoto(null);
          }}
        />
      )}
    </div>,
    document.body,
  );
}
