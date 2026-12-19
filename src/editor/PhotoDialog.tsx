import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ImageUp, RotateCcw, X } from 'lucide-react';
import type { ImageEdit } from './pageEdits';

type Rect = { x: number; y: number; w: number; h: number }; // parts of the photo, 0..1
type Result = { file?: string; source: string; w?: string; ratio?: number };
type Props = {
  el: HTMLElement;
  original: string;
  edit?: ImageEdit;
  source: (path: string) => string;
  onApply: (r: Result) => Promise<void>;
  onReset: () => void;
  onClose: () => void;
};

const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };
const MAX_SIDE = 2000;
const MAX_CHARS = 3_500_000; // the server takes at most 4.5 MB at once
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const readFile = (f: File) =>
  new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = no;
    r.readAsDataURL(f);
  });

/** cut out the chosen part and make it small enough for a fast website; keeps transparency */
function cut(img: HTMLImageElement, r: Rect) {
  const w = img.naturalWidth * r.w;
  const h = img.naturalHeight * r.h;
  let side = MAX_SIDE;
  for (let quality = 0.88; ; quality -= 0.12, side *= 0.85) {
    const s = Math.min(1, side / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * s));
    c.height = Math.max(1, Math.round(h * s));
    c.getContext('2d')!.drawImage(img, img.naturalWidth * r.x, img.naturalHeight * r.y, w, h, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/webp', quality);
    if (url.length < MAX_CHARS || quality < 0.4) return url;
  }
}

/** Replace, crop and resize one photo. */
export function PhotoDialog({ el, original, edit, source, onApply, onReset, onClose }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ mode: string; px: number; py: number; from: Rect } | null>(null);
  // how big the photo is on the page right now
  const [box] = useState(() => {
    const r = el.getBoundingClientRect();
    const px = el.dataset.photoSlot === 'contain'; // logo: size in pixels, everything else: part of the space it has
    const room = el.parentElement!.clientWidth || r.width;
    return { ratio: r.width / r.height || 1, px, size: Math.round(px ? r.width : clamp((r.width / room) * 100, 10, 100)) };
  });
  const [src, setSrc] = useState(() => (edit && edit.to !== edit.from ? source(edit.to) : original));
  const [isNew, setIsNew] = useState(false);
  const [rect, setRect] = useState<Rect>(FULL);
  const [shape, setShape] = useState('free');
  const [size, setSize] = useState(box.size);
  const [follow, setFollow] = useState(!!edit?.ratio);
  const [natural, setNatural] = useState(0); // width / height of the full photo
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const SHAPES: [string, string, number][] = [
    ['free', 'Free', 0],
    ['box', 'Same as page', box.ratio],
    ['1', 'Square', 1],
    ['4:3', '4:3', 4 / 3],
    ['16:9', '16:9', 16 / 9],
    ['3:4', 'Portrait', 3 / 4],
  ];
  const locked = SHAPES.find((s) => s[0] === shape)![2];
  const k = locked && natural ? locked / natural : 0; // rect.w / rect.h for the locked shape

  const pickShape = (key: string, ratio: number) => {
    setShape(key);
    if (!ratio) return;
    const want = ratio / natural;
    const w = Math.min(1, want);
    const h = w / want;
    setRect({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
  };

  const down = (mode: string) => (e: PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    stage.current!.setPointerCapture(e.pointerId);
    drag.current = { mode, px: e.clientX, py: e.clientY, from: rect };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const b = stage.current!.getBoundingClientRect();
    const dx = (e.clientX - d.px) / b.width;
    const dy = (e.clientY - d.py) / b.height;
    const f = d.from;
    if (d.mode === 'move') {
      setRect({ ...f, x: clamp(f.x + dx, 0, 1 - f.w), y: clamp(f.y + dy, 0, 1 - f.h) });
      return;
    }
    const left = d.mode.includes('l');
    const top = d.mode.includes('t');
    const roomW = left ? f.x + f.w : 1 - f.x;
    const roomH = top ? f.y + f.h : 1 - f.y;
    let w = clamp(f.w + (left ? -dx : dx), 0.05, roomW);
    let h = clamp(f.h + (top ? -dy : dy), 0.05, roomH);
    if (k) {
      w = Math.min(w, roomH * k);
      h = w / k;
    }
    setRect({ w, h, x: left ? f.x + f.w - w : f.x, y: top ? f.y + f.h - h : f.y });
  };

  const apply = async () => {
    const img = imgRef.current;
    if (!img?.naturalWidth) return;
    setBusy(true);
    try {
      const cropped = rect.w < 0.995 || rect.h < 0.995;
      const unit = box.px ? 'px' : '%';
      await onApply({
        source: src,
        file: isNew || cropped ? cut(img, rect) : undefined,
        w: size !== box.size ? `${size}${unit}` : edit?.w,
        ratio: follow ? Math.round(((natural * rect.w) / rect.h) * 1000) / 1000 : undefined,
      });
    } catch {
      setError('This photo could not be changed. Please try another one.');
      setBusy(false);
    }
  };

  const pill = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition-colors ${on ? 'bg-ink text-white ring-ink' : 'bg-white text-ink ring-ink/15 hover:ring-ink/50'}`;
  const handle = 'absolute h-5 w-5 rounded-full border-2 border-white bg-brand-500 shadow';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/75 p-3 backdrop-blur-sm" data-lenis-prevent>
      <div role="dialog" aria-modal="true" aria-label="Edit photo" className="flex max-h-full w-full max-w-3xl flex-col overflow-y-auto rounded-3xl bg-white p-5 text-ink shadow-2xl sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold uppercase">Edit photo</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-paper">
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">
          <ImageUp className="h-4 w-4" /> {src ? 'Choose another photo' : 'Choose a photo'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              setError('');
              setSrc(await readFile(f));
              setIsNew(true);
              setRect(FULL);
              setShape('free');
            }}
          />
        </label>
        {error && <p className="mt-2 text-sm font-medium text-red-600">{error}</p>}

        {src && (
          <>
            <p className="mt-5 text-xs font-semibold text-ink/60">Crop: drag the corners, or drag the box to move it</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SHAPES.map(([key, label, ratio]) => (
                <button key={key} type="button" disabled={!natural} className={pill(shape === key)} onClick={() => pickShape(key, ratio)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex justify-center rounded-2xl bg-ink/90 p-3">
              <div
                ref={stage}
                className="relative touch-none select-none overflow-hidden"
                onPointerMove={onMove}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              >
                <img
                  ref={imgRef}
                  src={src}
                  alt=""
                  draggable={false}
                  {...(/^https?:/.test(src) && { crossOrigin: 'anonymous' as const })}
                  onLoad={(e) => setNatural(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
                  onError={() => {
                    setError('This photo could not be opened. Please use a JPG, PNG or WebP photo.');
                    setSrc('');
                  }}
                  className="block max-h-[42vh] max-w-full"
                />
                <div
                  data-crop
                  onPointerDown={down('move')}
                  className="absolute cursor-move border-2 border-white shadow-[0_0_0_200vmax_rgba(7,20,15,0.6)]"
                  style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` }}
                >
                  <i onPointerDown={down('tl')} className={`${handle} -left-0.5 -top-0.5 cursor-nwse-resize`} />
                  <i onPointerDown={down('tr')} className={`${handle} -right-0.5 -top-0.5 cursor-nesw-resize`} />
                  <i onPointerDown={down('bl')} className={`${handle} -bottom-0.5 -left-0.5 cursor-nesw-resize`} />
                  <i onPointerDown={down('br')} data-crop-corner className={`${handle} -bottom-0.5 -right-0.5 cursor-nwse-resize`} />
                </div>
              </div>
            </div>

            <label className="mt-5 block text-xs font-semibold text-ink/60">
              Size on the page: <span className="text-ink">{size}{box.px ? ' px' : '%'} wide</span>
              <input
                type="range"
                min={box.px ? 40 : 10}
                max={box.px ? 240 : 100}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="mt-2 block w-full accent-brand-500"
              />
            </label>
            <label className="mt-4 flex items-start gap-2.5 text-sm">
              <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-500" />
              <span>
                Show the full cropped photo
                <span className="block text-xs text-ink/55">If this is off, the photo fills its present box and the edges may be cut.</span>
              </span>
            </label>
          </>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {edit && (
            <button type="button" onClick={onReset} className="mr-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-ink/70 hover:bg-paper">
              <RotateCcw className="h-4 w-4" /> Original photo
            </button>
          )}
          <button type="button" onClick={onClose} className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-semibold hover:bg-paper">
            Cancel
          </button>
          <button type="button" onClick={apply} disabled={!src || !natural || busy} className="rounded-full bg-brand-500 px-7 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40">
            {busy ? 'Working…' : 'Apply'}
          </button>
        </div>
      </div>
    </div>
  );
}
