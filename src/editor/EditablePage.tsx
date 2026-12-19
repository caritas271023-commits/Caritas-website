import { lazy, startTransition, Suspense, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageModel, type PageEdits } from './pageEdits';

// editor UI is only for our own computer (`npm run dev`); visitors of the published site never get it
const Editor = import.meta.env.DEV ? lazy(() => import('./Editor')) : null;

// edits saved since this tab was loaded, so leaving the page and coming back shows them too
const latest = new WeakMap<PageEdits, PageEdits>();

function Content({ edits, children, onModel }: { edits: PageEdits; children: ReactNode; onModel: (m: PageModel) => void }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const model = useRef<PageModel | null>(null);
  // layout effect: runs before the first paint and before the scroll animations look for their elements
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (!model.current || model.current.root !== ref.current) {
      model.current = new PageModel(ref.current);
      model.current.apply(edits);
    }
    onModel(model.current);
  }, [edits, onModel]);
  return <div ref={ref}>{children}</div>;
}

/** Shows `children` with the saved edits on top; with ?edit=1 in the address everything becomes editable. */
export function EditablePage({ saved, children }: { saved: PageEdits; children: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const editing = Editor !== null && params.has('edit');
  const [state, setState] = useState({ edits: latest.get(saved) ?? saved, version: 0 });
  // a fresh copy of the page whenever editing starts, ends or is reset
  const key = `${state.version}-${editing}`;
  // remember which copy a model belongs to: the editor must never open on the previous one
  const [current, setCurrent] = useState<{ key: string; model: PageModel } | null>(null);
  const onModel = useCallback((model: PageModel) => setCurrent({ key, model }), [key]);
  const close = (next?: PageEdits) => {
    if (next) latest.set(saved, next);
    startTransition(() => {
      setState((s) => ({ edits: next ?? s.edits, version: s.version + 1 }));
      setParams({}, { replace: true, preventScrollReset: true });
    });
  };

  return (
    <>
      <Content key={key} edits={state.edits} onModel={onModel}>
        {children}
      </Content>
      {editing && Editor && current?.key === key && (
        <Suspense fallback={null}>
          <Editor key={key} model={current.model} initial={state.edits} onSaved={close} onCancel={() => close()} />
        </Suspense>
      )}
    </>
  );
}
