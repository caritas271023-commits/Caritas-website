import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import published from '../data/siteEdits.json';
import { PageModel, type SiteEdits } from './pageEdits';

// the editor itself is only downloaded after somebody presses Login
const Editor = lazy(() => import('./Editor'));
const Login = lazy(() => import('./Login'));

export type Session = { token: string; version: string; edits: SiteEdits };
export const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

type Site = {
  editing: boolean;
  /** goes up whenever the page has to be drawn again with the present edits */
  round: number;
  edits: { current: SiteEdits };
  models: Map<string, PageModel>;
  openLogin: () => void;
};
const SiteContext = createContext<Site | null>(null);
const useSite = () => useContext(SiteContext)!;
export const useOpenLogin = () => useSite().openLogin;

export function SiteEditor({ children }: { children: ReactNode }) {
  const edits = useRef(published as unknown as SiteEdits);
  const [models] = useState(() => new Map<string, PageModel>());
  const [asking, setAsking] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [round, setRound] = useState(0);
  const redraw = useCallback(() => setRound((r) => r + 1), []);
  const openLogin = useCallback(() => setAsking(true), []);
  const editing = session !== null;
  const site = useMemo(() => ({ editing, round, edits, models, openLogin }), [editing, round, models, openLogin]);

  return (
    <SiteContext.Provider value={site}>
      {children}
      <Suspense fallback={null}>
        {asking && (
          <Login
            onClose={() => setAsking(false)}
            onLogin={(s) => {
              // start from what is saved on GitHub: the live site can be a minute behind
              edits.current = copy(s.edits);
              setAsking(false);
              setSession(s);
              redraw();
            }}
          />
        )}
        {session && (
          <Editor
            session={session}
            draft={edits}
            models={models}
            round={round}
            redraw={redraw}
            onExit={(saved) => {
              edits.current = saved;
              setSession(null);
              redraw();
            }}
          />
        )}
      </Suspense>
    </SiteContext.Provider>
  );
}

/** A part of the website whose saved edits are shown, and which can be edited after login. */
export function Region({ id, children }: { id: string; children: ReactNode }) {
  const { round, editing } = useSite();
  return (
    <RegionBody key={`${id} ${round} ${editing}`} id={id}>
      {children}
    </RegionBody>
  );
}

// a photo saved a moment ago is already on GitHub, but not yet on the live site
const RAW = 'https://raw.githubusercontent.com/caritas271023-commits/Caritas-website/main/public';
const fromGitHub = (img: HTMLImageElement) => {
  const path = img.getAttribute('src') ?? '';
  if (path.startsWith('/images/edited/')) {
    img.removeAttribute('srcset');
    img.crossOrigin = 'anonymous';
    img.src = RAW + path;
  }
};

function RegionBody({ id, children }: { id: string; children: ReactNode }) {
  const { edits, models, editing } = useSite();
  const ref = useRef<HTMLDivElement | null>(null);
  const done = useRef<PageModel | null>(null);
  const navigate = useNavigate();

  // layout effect: runs before the first paint and before the scroll animations look for their elements
  useLayoutEffect(() => {
    if (!done.current) {
      done.current = new PageModel(id, ref.current!);
      done.current.apply(edits.current[id], editing ? fromGitHub : undefined, editing);
      if (editing) done.current.makeEditable();
    }
    const model = done.current;
    models.set(id, model);
    return () => {
      if (models.get(id) === model) models.delete(id);
    };
  }, [id, edits, models, editing]);

  // links that were changed or copied in the editor are unknown to the router
  const follow = (e: MouseEvent, a: HTMLAnchorElement) => {
    const href = a.getAttribute('href') ?? '';
    if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || !/^\/(?!docs\/)/.test(href)) return;
    e.preventDefault();
    navigate(href);
  };
  return (
    <div
      ref={ref}
      data-edit-region={id}
      onClickCapture={(e) => {
        const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-edited-link]');
        if (!a || editing) return;
        e.stopPropagation(); // keep the original link from opening its old page
        follow(e, a);
      }}
      onClick={(e) => {
        const a = (e.target as Element).closest('a');
        if (a && !e.defaultPrevented && !editing) follow(e, a);
      }}
    >
      {children}
    </div>
  );
}
