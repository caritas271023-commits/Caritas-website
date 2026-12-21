import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, Fingerprint, Lock, Pencil } from 'lucide-react';
import { AddFingerprint, green, plain } from './AddFingerprint';
import { call } from './api';
import { canUseFingerprint, fingerprintLogin, savedHere } from './passkey';
import type { Session } from './SiteEditor';

export default function Login({ onLogin, onClose }: { onLogin: (s: Session) => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [able, setAble] = useState<boolean | null>(null);
  const [owner, setOwner] = useState(savedHere); // whose fingerprint was added on this device
  const [session, setSession] = useState<Session | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => void canUseFingerprint().then(setAble), []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const enter = async (login: () => Promise<Session>, then: (s: Session) => void) => {
    setBusy(true);
    setError('');
    try {
      then(await login());
    } catch (err) {
      setError((err as Error).message);
      setOwner(savedHere());
    }
    setBusy(false);
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    enter(() => call<Session>({ action: 'login', password }), setSession);
  };
  const openEditor = useCallback(() => session && onLogin(session), [session, onLogin]);

  const choice = 'group flex w-full items-center gap-4 rounded-2xl border border-ink/12 p-4 text-left transition-colors hover:border-brand-500 hover:bg-brand-500/5 disabled:opacity-45';
  const badge = 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white';

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/70 p-5 backdrop-blur-sm"
      data-lenis-prevent
      onMouseDown={(e) => e.target === e.currentTarget && !session && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label="Login" className="max-h-full w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-7 text-ink shadow-2xl">
        {session && adding ? (
          <AddFingerprint token={session.token} next={{ label: 'Open editor', go: openEditor }} onBack={() => setAdding(false)} />
        ) : session ? (
          <>
            <h2 className="text-2xl font-extrabold uppercase">Welcome</h2>
            <p className="mt-1 text-sm text-ink/60">What do you want to do?</p>
            <div className="mt-5 grid gap-3">
              <button type="button" autoFocus onClick={openEditor} className={choice}>
                <span className={badge}>
                  <Pencil className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-bold">Editor mode</span>
                  <span className="block text-xs text-ink/55">Change the website</span>
                </span>
                <ChevronRight className="h-5 w-5 text-ink/35" />
              </button>
              <button type="button" disabled={!able || !!owner} onClick={() => setAdding(true)} className={choice}>
                <span className={badge}>
                  <Fingerprint className="h-6 w-6" />
                </span>
                <span className="flex-1">
                  <span className="block font-bold">Add fingerprint</span>
                  <span className="block text-xs text-ink/55">
                    {able === false ? 'This device has no fingerprint or screen lock' : owner ? `Already added: ${owner}` : 'Log in without the password next time'}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 text-ink/35" />
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white">
              <Lock className="h-5 w-5" />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold uppercase">Login</h2>
            {able && owner ? (
              <>
                <button type="button" autoFocus disabled={busy} onClick={() => enter(fingerprintLogin, onLogin)} className={`${green} mt-4 !py-4`}>
                  <Fingerprint className={`h-6 w-6 ${busy ? 'animate-pulse' : ''}`} /> Login with fingerprint
                </button>
                <p className="mt-2 text-center text-xs text-ink/50">{owner}</p>
                <p className="mt-4 flex items-center gap-3 text-xs text-ink/45 before:h-px before:flex-1 before:bg-ink/12 after:h-px after:flex-1 after:bg-ink/12">or use the password</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink/60">Enter the password to edit the website.</p>
            )}
            <form onSubmit={submit}>
              <input
                name="password"
                type="password"
                required
                autoFocus={!owner}
                autoComplete="current-password"
                aria-label="Password"
                placeholder="Password"
                className="mt-4 w-full rounded-xl border border-ink/15 px-4 py-3.5 text-base outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
              />
              <p role="alert" className="mt-2 min-h-5 text-sm font-medium text-red-600">
                {error}
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={onClose} className={plain}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={able && owner ? plain : green}>
                  {busy ? 'Checking…' : 'Login'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
