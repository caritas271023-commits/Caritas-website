import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, ImageUp, RotateCcw, Trash2, Undo2, X } from 'lucide-react';
import { ITEM, PHOTO, SKIP, type PageEdits, type PageModel, type TextUnit } from './pageEdits';

type Props = { model: PageModel; initial: PageEdits; onSaved: (e: PageEdits) => void; onCancel: () => void };
type Hover = { item: string | null; photo: string | null; x: number; y: number };

const copyOf = (e: PageEdits): PageEdits => JSON.parse(JSON.stringify(e));

/** shrink a chosen photo so the website stays fast; keeps transparency */
async function toDataUrl(file: File) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.86);
}

export default function Editor({ model, initial, onSaved, onCancel }: Props) {
  const draft = useRef<PageEdits>(copyOf(initial));
  const base = useRef(JSON.stringify(initial));
  const spans = useRef(new Map<string, HTMLElement>());
  const unitOf = useRef(new WeakMap<Element, TextUnit>());
  const fileRef = useRef<HTMLInputElement | null>(null);
  const photoId = useRef<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState<string[]>([]);
  const [hover, setHover] = useState<Hover | null>(null);
  const dirtyRef = useRef(false);

  const changed = () => {
    dirtyRef.current = JSON.stringify(draft.current) !== base.current;
    setDirty(dirtyRef.current);
  };

  // turn every piece of text into an editable field
  useEffect(() => {
    const root = model.root as HTMLElement;
    root.classList.add('page-editing');

    const makeEditable = (u: TextUnit) => {
      // the red "photo missing" box is one big button for choosing a photo
      if (spans.current.has(u.id) || u.el.closest('[data-photo-slot]')) return;
      const span = document.createElement('span');
      span.className = 'pe-text';
      span.contentEditable = 'plaintext-only';
      if (span.contentEditable !== 'plaintext-only') span.contentEditable = 'true';
      span.spellcheck = false;
      span.textContent = u.nodes.map((n) => n.data).join('').trim();
      u.nodes[0].before(u.lead, span, u.trail);
      u.nodes.forEach((n) => (n.data = ''));
      spans.current.set(u.id, span);
      unitOf.current.set(span, u);
    };
    model.units.forEach(makeEditable);

    const field = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>('.pe-text') : null);
    const onInput = (e: Event) => {
      const span = field(e);
      const u = span && unitOf.current.get(span);
      if (!span || !u) return;
      const to = (span.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (to === u.from) delete draft.current.texts[u.id];
      else draft.current.texts[u.id] = { from: u.from, to };
      changed();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const span = field(e);
      if (!span) return;
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        span.blur();
      } else if (e.key === ' ' && span.closest('button')) {
        e.preventDefault(); // a space would otherwise press the button
        document.execCommand('insertText', false, ' ');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' && field(e)?.closest('button')) e.preventDefault();
    };
    const onPaste = (e: ClipboardEvent) => {
      if (!field(e)) return;
      e.preventDefault();
      document.execCommand('insertText', false, (e.clipboardData?.getData('text/plain') ?? '').replace(/\s+/g, ' '));
    };
    const noDrag = (e: Event) => e.preventDefault();

    const pick = (id: string) => {
      photoId.current = id;
      fileRef.current?.click();
    };
    // links and buttons must not fire while their text is being edited; photos open the file picker
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest('[data-pe-ui]')) return;
      if (root.contains(t)) {
        if (t.closest(SKIP)) return;
        e.preventDefault();
        e.stopPropagation();
        const p = t.closest('.pe-text') ? null : t.closest(PHOTO);
        const id = p && model.ids.get(p);
        if (id) pick(id);
        return;
      }
      if (dirtyRef.current && t.closest('a') && !window.confirm('Your changes are not saved. Leave without saving?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element;
      if (t.closest('[data-pe-ui]')) return;
      const item = t.closest(ITEM);
      const photo = t.closest(PHOTO);
      const itemId = (item && model.ids.get(item)) ?? null;
      const photoIdNow = (photo && model.ids.get(photo)) ?? null;
      const box = (itemId ? item : photoIdNow ? photo : null)?.getBoundingClientRect();
      setHover(box && root.contains(t) ? { item: itemId, photo: photoIdNow, x: box.right, y: box.top } : null);
    };
    const onScroll = () => setHover(null);
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault();
    };

    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('keyup', onKeyUp);
    root.addEventListener('paste', onPaste);
    root.addEventListener('dragstart', noDrag);
    root.addEventListener('drop', noDrag);
    document.addEventListener('click', onClick, true);
    document.addEventListener('pointerover', onOver);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('beforeunload', onLeave);
    return () => {
      root.classList.remove('page-editing');
      root.removeEventListener('input', onInput);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('keyup', onKeyUp);
      root.removeEventListener('paste', onPaste);
      root.removeEventListener('dragstart', noDrag);
      root.removeEventListener('drop', noDrag);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, [model]);

  const onFile = async (file?: File) => {
    const id = photoId.current;
    if (!file || !id) return;
    try {
      const to = await toDataUrl(file);
      model.setPhoto(id, to);
      draft.current.images[id] = { from: model.photos.get(id) ?? '', to };
      setError('');
      changed();
    } catch {
      setError('This file could not be opened. Please use a JPG, PNG or WebP photo.');
    }
  };

  const duplicate = (srcId: string) => {
    const d = draft.current;
    let n = 1;
    while (model.els.has(`${srcId}~${n}`)) n++;
    const id = `${srcId}~${n}`;
    const src = model.els.get(srcId);
    if (!src) return;
    const copy = src.cloneNode(true) as HTMLElement;
    if (copy.matches('[data-reveal]')) copy.removeAttribute('style');

    // same walk on both trees: give every element and text of the copy its own id
    const a = [src, ...Array.from(src.querySelectorAll('*'))];
    const b = [copy, ...Array.from(copy.querySelectorAll('*'))];
    const re = (old: string) => id + old.slice(srcId.length);
    a.forEach((el, i) => {
      const u = unitOf.current.get(el);
      if (u) {
        const nu: TextUnit = { ...u, id: re(u.id), el: b[i].parentElement ?? b[i], nodes: [] };
        model.units.set(nu.id, nu);
        unitOf.current.set(b[i], nu);
        spans.current.set(nu.id, b[i] as HTMLElement);
        if (d.texts[u.id]) d.texts[nu.id] = { ...d.texts[u.id] };
      }
      const old = model.ids.get(el);
      if (old === undefined) return;
      const nid = re(old);
      model.ids.set(b[i], nid);
      model.els.set(nid, b[i]);
      if (model.sigs.has(old)) model.sigs.set(nid, model.sigs.get(old)!);
      if (model.photos.has(old)) model.photos.set(nid, model.photos.get(old)!);
      if (d.images[old]) d.images[nid] = { ...d.images[old] };
      if (old !== srcId && old in d.hidden) d.hidden[nid] = d.hidden[old];
    });
    src.after(copy);
    d.dups.push({ src: srcId, id, sig: model.sigs.get(srcId) ?? '' });
    copy.animate([{ backgroundColor: 'rgba(20,154,94,.45)' }, {}], 900);
    copy.querySelector<HTMLElement>('.pe-text')?.focus({ preventScroll: true });
    setHover(null);
    changed();
  };

  const remove = (id: string) => {
    (model.els.get(id) as HTMLElement).style.display = 'none';
    draft.current.hidden[id] = model.sigs.get(id) ?? '';
    setRemoved((r) => [...r, id]);
    setHover(null);
    changed();
  };
  const undoRemove = () => {
    const id = removed[removed.length - 1];
    const el = model.els.get(id) as HTMLElement;
    el.style.display = '';
    delete draft.current.hidden[id];
    el.scrollIntoView({ block: 'center' });
    setRemoved((r) => r.slice(0, -1));
    changed();
  };

  const save = async (edits: PageEdits) => {
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/__page-editor/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(edits),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error);
      dirtyRef.current = false;
      onSaved(body as PageEdits);
    } catch (e) {
      setBusy(false);
      setError(`Not saved: ${e instanceof Error && e.message ? e.message : 'is the website server running?'}`);
    }
  };
  const cancel = () => {
    if (dirtyRef.current && !window.confirm('Discard the changes you have not saved?')) return;
    dirtyRef.current = false;
    onCancel();
  };
  const reset = () => {
    if (window.confirm('Remove ALL edits ever saved on this page and go back to the original?'))
      save({ texts: {}, images: {}, dups: [], hidden: {} });
  };

  const btn = 'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-40';
  const tool = 'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20';
  return createPortal(
    <div data-pe-ui>
      <div className="fixed inset-x-0 top-0 z-[60] bg-ink text-white shadow-2xl" role="toolbar" aria-label="Page editor">
        <div className="mx-auto flex min-h-20 max-w-[90rem] flex-wrap items-center gap-2 px-4 py-3 sm:px-8 lg:px-12">
          <div className="mr-auto">
            <p className="text-sm font-bold">Editing: Products page</p>
            <p className={`text-xs ${error ? 'font-semibold text-red-400' : 'text-white/60'}`} role="status">
              {error || (dirty ? 'You have unsaved changes' : 'Click any text or photo to change it')}
            </p>
          </div>
          {removed.length > 0 && (
            <button type="button" onClick={undoRemove} className={`${btn} bg-white/10 hover:bg-white/20`}>
              <Undo2 className="h-4 w-4" /> Undo delete
            </button>
          )}
          <button type="button" onClick={reset} disabled={busy} className={`${btn} text-white/70 hover:bg-white/10`}>
            <RotateCcw className="h-4 w-4" /> <span className="hidden sm:inline">Reset to original</span>
          </button>
          <button type="button" onClick={cancel} disabled={busy} className={`${btn} bg-white/10 hover:bg-white/20`}>
            <X className="h-4 w-4" /> {dirty ? 'Cancel' : 'Close'}
          </button>
          <button
            type="button"
            onClick={() => save(draft.current)}
            disabled={busy || !dirty}
            className={`${btn} bg-brand-500 px-6 text-white hover:bg-brand-400`}
          >
            <Check className="h-4 w-4" /> {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {hover && (
        <div
          className="fixed z-[59] flex -translate-x-full gap-0.5 rounded-full bg-ink p-1 shadow-xl ring-1 ring-white/20"
          style={{ left: Math.min(hover.x, window.innerWidth - 8), top: Math.max(hover.y - 16, 84) }}
        >
          {hover.photo && (
            <button
              type="button"
              className={tool}
              onClick={() => {
                photoId.current = hover.photo;
                fileRef.current?.click();
              }}
            >
              <ImageUp className="h-3.5 w-3.5" /> Change photo
            </button>
          )}
          {hover.item && (
            <>
              <button type="button" className={tool} onClick={() => duplicate(hover.item!)} title="Add a copy below">
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
              <button type="button" className={`${tool} text-red-300`} onClick={() => remove(hover.item!)} title="Delete this item">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>,
    document.body,
  );
}
