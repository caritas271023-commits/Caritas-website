import { useState, type FormEvent } from 'react';
import { Check, Fingerprint } from 'lucide-react';
import { addDevice, type Device } from './passkey';

export const green = 'inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40';
export const plain = 'inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold hover:bg-paper disabled:opacity-40';

/** the print fills with colour while the device reads the finger, like on a phone */
function Scan({ done }: { done: boolean }) {
  return (
    <div className={`fp-scan relative mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-brand-500/10 ${done ? 'fp-done' : ''}`} aria-hidden>
      <span className="fp-ring absolute inset-0 rounded-full border-2 border-brand-500" />
      <span className="fp-ring absolute inset-0 rounded-full border-2 border-brand-500 [animation-delay:0.9s]" />
      <span className="relative block h-20 w-20">
        <Fingerprint className="absolute inset-0 h-full w-full text-ink/15" strokeWidth={1.4} />
        <Fingerprint className="fp-fill absolute inset-0 h-full w-full text-brand-500" strokeWidth={1.4} />
        <span className="fp-line absolute -inset-x-3 h-0.5 rounded-full bg-brand-400 shadow-[0_0_12px_2px_#34b578]" />
      </span>
      <span className="fp-tick absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white ring-4 ring-white">
        <Check className="h-6 w-6" strokeWidth={3} />
      </span>
    </div>
  );
}

type Props = {
  token: string;
  onAdded?: (d: Device[]) => void;
  /** where to go after the fingerprint is saved */
  next: { label: string; go: () => void };
  onBack: () => void;
};

/** Asks for the person's name, then reads the fingerprint and saves it. */
export function AddFingerprint({ token, onAdded, next, onBack }: Props) {
  const [step, setStep] = useState<'name' | 'scan' | 'done'>('name');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const start = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStep('scan');
    try {
      const list = await addDevice(token, name.trim());
      setStep('done');
      onAdded?.(list);
    } catch (err) {
      setError((err as Error).message);
      setStep('name');
    }
  };

  if (step !== 'name')
    return (
      <div className="pt-2 text-center">
        <Scan done={step === 'done'} />
        <h2 className="mt-6 text-2xl font-extrabold uppercase">{step === 'done' ? 'Saved' : 'Touch the sensor'}</h2>
        <p role="status" className="mt-1 min-h-10 text-sm text-ink/60">
          {step === 'done'
            ? `${name.trim()}, next time you can log in with your fingerprint.`
            : 'Put your finger on the fingerprint sensor and follow the message from your device.'}
        </p>
        {step === 'done' && (
          <button type="button" autoFocus onClick={next.go} className={`${green} mt-4`}>
            {next.label}
          </button>
        )}
      </div>
    );
  return (
    <form onSubmit={start}>
      <h2 className="text-2xl font-extrabold uppercase">Add fingerprint</h2>
      <p className="mt-1 text-sm text-ink/60">Whose fingerprint is this?</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        autoFocus
        maxLength={30}
        pattern=".*\S.*"
        aria-label="Name"
        placeholder="First name"
        className="mt-5 w-full rounded-xl border border-ink/15 px-4 py-3.5 text-base outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
      />
      <p role="alert" className="mt-2 min-h-5 text-sm font-medium text-red-600">
        {error}
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onBack} className={plain}>
          Back
        </button>
        <button type="submit" className={green}>
          Continue
        </button>
      </div>
    </form>
  );
}
