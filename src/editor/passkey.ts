import { call } from './api';
import type { Session } from './SiteEditor';

export type Device = { id: string; name: string; device: string; added: string };

/** remembers on this device whose fingerprint was added, so the login can offer it first */
const KEY = 'caritas-fingerprint';
const read = (): { id: string; name: string } | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
};
export const savedHere = () => read()?.name ?? '';
export const forgetHere = (id?: string) => {
  if (!id || read()?.id === id) localStorage.removeItem(KEY);
};

const toBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const toText = (b: ArrayBuffer) =>
  btoa(Array.from(new Uint8Array(b), (x) => String.fromCharCode(x)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/** does this device have a fingerprint reader, Face ID or a screen lock the browser can use? */
export const canUseFingerprint = async () =>
  !!window.PublicKeyCredential && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false));

const explain = (e: unknown) => {
  const name = e instanceof DOMException ? e.name : '';
  if (name === 'NotAllowedError') return new Error('The fingerprint was not read. Please try again');
  if (name === 'InvalidStateError') return new Error('A fingerprint is already added on this device');
  if (name) return new Error('Fingerprint does not work on this device. Please use the password');
  return e as Error;
};

const challenge = async () => toBytes((await call<{ challenge: string }>({ action: 'challenge' })).challenge);

export async function fingerprintLogin(): Promise<Session> {
  try {
    const cred = (await navigator.credentials.get({
      publicKey: { challenge: await challenge(), rpId: location.hostname, userVerification: 'required', timeout: 60_000 },
    })) as PublicKeyCredential;
    const r = cred.response as AuthenticatorAssertionResponse;
    return await call<Session>({
      action: 'fingerprint',
      id: cred.id,
      clientData: toText(r.clientDataJSON),
      authData: toText(r.authenticatorData),
      signature: toText(r.signature),
    });
  } catch (e) {
    if ((e as Error).message.includes('not added')) forgetHere(); // removed by somebody in the meantime
    throw explain(e);
  }
}

const deviceName = () => {
  const ua = navigator.userAgent;
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android phone' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows computer' : 'Computer';
  const browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return `${os} (${browser})`;
};

export async function addDevice(token: string, name: string): Promise<Device[]> {
  try {
    const known = (await call<{ devices: Device[] }>({ action: 'devices' }, token)).devices;
    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge: await challenge(),
        rp: { name: 'Caritas Safety Products', id: location.hostname },
        user: { id: new TextEncoder().encode('caritas-website-editor'), name: 'Website editor', displayName: 'Website editor' },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' },
        excludeCredentials: known.map((d) => ({ type: 'public-key' as const, id: toBytes(d.id) })),
        timeout: 60_000,
      },
    })) as PublicKeyCredential;
    const r = cred.response as AuthenticatorAttestationResponse;
    const key = r.getPublicKey();
    if (!key) throw new Error('Fingerprint does not work on this device. Please use the password');
    const { devices } = await call<{ devices: Device[] }>(
      { action: 'addDevice', id: cred.id, name, device: deviceName(), clientData: toText(r.clientDataJSON), publicKey: toText(key) },
      token,
    );
    localStorage.setItem(KEY, JSON.stringify({ id: cred.id, name }));
    return devices;
  } catch (e) {
    throw explain(e);
  }
}
