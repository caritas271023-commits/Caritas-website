import { useEffect, useState } from 'react';
import { Fingerprint, Trash2, X } from 'lucide-react';
import { AddFingerprint, green } from './AddFingerprint';
import { call } from './api';
import { canUseFingerprint, forgetHere, type Device } from './passkey';

/** Whose fingerprints may open the editor. */
export function FingerprintDialog({ token, onClose }: { token: string; onClose: () => void }) {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [able, setAble] = useState(true);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    canUseFingerprint().then(setAble);
    call<{ devices: Device[] }>({ action: 'devices' }, token)
      .then((r) => setDevices(r.devices))
      .catch((e: Error) => setError(e.message));
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [token, onClose]);

  const remove = async (d: Device) => {
    if (!window.confirm(`Remove the fingerprint of ${d.name}?`)) return;
    setBusy(true);
    setError('');
    try {
      setDevices((await call<{ devices: Device[] }>({ action: 'removeDevice', id: d.id }, token)).devices);
      forgetHere(d.id);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm"
      data-lenis-prevent
      onMouseDown={(e) => e.target === e.currentTarget && !adding && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label="Fingerprints" className="relative max-h-full w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-7 text-ink shadow-2xl">
        {adding ? (
          <AddFingerprint token={token} onAdded={setDevices} next={{ label: 'OK', go: () => setAdding(false) }} onBack={() => setAdding(false)} />
        ) : (
          <>
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 rounded-full p-2 hover:bg-paper">
              <X className="h-5 w-5" />
            </button>
            <h2 className="pr-10 text-2xl font-extrabold uppercase">Fingerprints</h2>
            <p className="mt-1 text-sm text-ink/60">These people can log in with a fingerprint.</p>
            {devices && (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {devices.length === 0 && <li className="py-3 text-sm text-ink/50">No fingerprint added yet</li>}
                {devices.map((d) => (
                  <li key={d.id} data-device className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span>
                      <span className="font-semibold">{d.name}</span>
                      <span className="block text-xs text-ink/50">
                        {d.device} · {d.added}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => remove(d)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p role="alert" className="mt-2 min-h-5 text-sm font-medium text-red-600">
              {error || (!able && 'This device has no fingerprint or screen lock the browser can use')}
            </p>
            <button type="button" disabled={busy || !able || !devices} onClick={() => setAdding(true)} className={`${green} mt-2`}>
              <Fingerprint className="h-5 w-5" /> Add fingerprint
            </button>
          </>
        )}
      </div>
    </div>
  );
}
