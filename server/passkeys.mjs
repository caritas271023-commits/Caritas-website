// Fingerprint / Face ID login (WebAuthn passkeys).
// Only public keys are stored (server/passkeys.json). The fingerprint and the private key never leave the person's device.
import { createHash, createPublicKey, randomBytes, verify } from 'node:crypto';

const sha256 = (v) => createHash('sha256').update(v).digest();
const bytes = (v) => Buffer.from(String(v ?? ''), 'base64url');
const CHALLENGE_MS = 3 * 60 * 1000;
export const hostName = (host) => String(host).replace(/:\d+$/, '');

/** a signed, short-lived random value: the server does not have to remember it */
export const newChallenge = (sign) => {
  const value = `${Date.now() + CHALLENGE_MS}.${randomBytes(16).toString('hex')}`;
  return Buffer.from(`${value}.${sign(`challenge:${value}`)}`).toString('base64url');
};
const goodChallenge = (challenge, sign, same) => {
  const [exp, nonce, mac] = bytes(challenge).toString().split('.');
  return !!mac && Number(exp) > Date.now() && same(mac, sign(`challenge:${exp}.${nonce}`));
};

function goodClientData(clientData, type, host, sign, same) {
  try {
    const c = JSON.parse(clientData.toString('utf8'));
    return c.type === type && new URL(c.origin).host === host && !c.crossOrigin && goodChallenge(c.challenge, sign, same);
  } catch {
    return false;
  }
}

const clean = (v, max) => String(v ?? '').replace(/[^\p{L}\p{M}\p{N} .()'-]/gu, '').trim().slice(0, max);

/** checks a new device and returns what has to be stored, or null */
export function readNewKey(b, host, sign, same) {
  if (!/^[\w-]{16,1400}$/.test(b.id ?? '') || !goodClientData(bytes(b.clientData), 'webauthn.create', host, sign, same)) return null;
  try {
    const key = createPublicKey({ key: bytes(b.publicKey), format: 'der', type: 'spki' });
    const d = key.asymmetricKeyDetails;
    if (!(d.namedCurve === 'prime256v1' || (key.asymmetricKeyType === 'rsa' && d.modulusLength >= 2048))) return null;
  } catch {
    return null;
  }
  return { id: b.id, name: clean(b.name, 30) || 'No name', device: clean(b.device, 40), site: hostName(host), added: new Date().toISOString().slice(0, 10), publicKey: b.publicKey };
}

/** true only if the device that owns the stored key signed our challenge just now, after checking the person */
export function checkLogin(b, stored, host, sign, same) {
  const clientData = bytes(b.clientData);
  const auth = bytes(b.authData);
  if (!stored || stored.site !== hostName(host) || !goodClientData(clientData, 'webauthn.get', host, sign, same)) return false;
  const PRESENT = 1;
  const VERIFIED = 4; // fingerprint, face or device PIN was checked
  if (auth.length < 37 || !auth.subarray(0, 32).equals(sha256(stored.site)) || (auth[32] & (PRESENT | VERIFIED)) !== (PRESENT | VERIFIED)) return false;
  try {
    const key = createPublicKey({ key: bytes(stored.publicKey), format: 'der', type: 'spki' });
    return verify('sha256', Buffer.concat([auth, sha256(clientData)]), key, bytes(b.signature));
  } catch {
    return false;
  }
}
