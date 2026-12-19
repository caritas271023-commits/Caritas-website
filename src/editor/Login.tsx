import { useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Lock } from 'lucide-react';
import { call } from './api';
import type { Session } from './SiteEditor';

export default function Login({ onLogin, onClose }: { onLogin: (s: Session) => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    setBusy(true);
    setError('');
    try {
      onLogin(await call<Session>({ action: 'login', password }));
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/70 p-5 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label="Login" className="w-full max-w-sm rounded-3xl bg-white p-7 text-ink shadow-2xl">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white">
          <Lock className="h-5 w-5" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold uppercase">Login</h2>
        <p className="mt-1 text-sm text-ink/60">Enter the password to edit the website.</p>
        <input
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          aria-label="Password"
          placeholder="Password"
          className="mt-5 w-full rounded-xl border border-ink/15 px-4 py-3.5 text-base outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
        />
        <p role="alert" className="mt-2 min-h-5 text-sm font-medium text-red-600">
          {error}
        </p>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-ink/15 py-3 text-sm font-semibold hover:bg-paper">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="flex-1 rounded-full bg-brand-500 py-3 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50">
            {busy ? 'Checking…' : 'Login'}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
