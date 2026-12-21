// Page editor, server side. Shared by the live site (api/editor.js -> GitHub) and by `npm run dev` (-> local files).
// The password and the GitHub token live only in environment variables, never in the code: this repository is public.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { checkLogin, hostName, newChallenge, readNewKey } from './passkeys.mjs';

const SESSION_MS = 12 * 60 * 60 * 1000;
const DATA_URL = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+=*)$/;
const IMAGE_PATH = /^\/images\/edited\/[0-9a-f]{16}\.(webp|png|jpg)$/;
const SAFE_LINK = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i;

export const EDITS_FILE = 'src/data/siteEdits.json';
export const KEYS_FILE = 'server/passkeys.json';
const MAX_DEVICES = 20;
export const toFile = (edits) => `${JSON.stringify(edits, null, 2)}\n`;
export const gitSha = (text) => createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0${text}`).digest('hex');

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v) => typeof v === 'string';
const all = (o, f) => isObj(o) && Object.values(o).every(f);
const pair = (v) => isObj(v) && str(v.from) && str(v.to);

function validEdits(site) {
  return all(
    site,
    (e) =>
      isObj(e) &&
      all(e.texts, pair) &&
      all(e.links, (l) => pair(l) && SAFE_LINK.test(l.to)) &&
      all(
        e.images,
        (i) =>
          pair(i) &&
          (i.to === i.from || IMAGE_PATH.test(i.to)) &&
          (i.w === undefined || /^\d+(\.\d+)?(%|px)$/.test(i.w)) &&
          (i.ratio === undefined || typeof i.ratio === 'number'),
      ) &&
      all(e.hidden, str) &&
      all(e.order, (l) => Array.isArray(l) && l.every(str)) &&
      Array.isArray(e.dups) &&
      e.dups.every((d) => isObj(d) && str(d.src) && str(d.id) && str(d.sig)),
  );
}

const same = (a, b) => {
  const h = (s) => createHash('sha256').update(String(s)).digest();
  return timingSafeEqual(h(a), h(b));
};

/**
 * store: { load(): {edits, version}, image(path, buffer): blobId, commit(edits, version, images): version,
 *          keys(): device[], changeKeys(fn): device[] }
 */
export function editorApi({ password, secret, store }) {
  // the password is part of the key, so changing it signs everybody out
  const sign = (exp) => createHmac('sha256', `${secret}:${password}`).update(String(exp)).digest('hex');
  const check = (token) => {
    const [exp, mac] = String(token ?? '').split('.');
    if (!mac || !(Number(exp) > Date.now()) || !same(mac, sign(exp))) throw new HttpError(401, 'Please log in again');
  };

  const session = async () => {
    const exp = Date.now() + SESSION_MS;
    return { token: `${exp}.${sign(exp)}`, ...(await store.load()) };
  };
  const devices = (list, host) => ({
    devices: list.filter((k) => k.site === hostName(host)).map(({ id, name, device, added }) => ({ id, name, device, added })),
  });

  const actions = {
    async login(b) {
      if (!same(b.password ?? '', password)) {
        await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
        throw new HttpError(401, 'Wrong password');
      }
      return session();
    },
    async challenge() {
      return { challenge: newChallenge(sign) };
    },
    async fingerprint(b, host) {
      const stored = (await store.keys()).find((k) => k.id === b.id);
      if (!stored) throw new HttpError(401, 'This device is not added yet. Log in with the password first');
      if (!checkLogin(b, stored, host, sign, same)) throw new HttpError(401, 'Fingerprint login did not work. Please try again');
      return session();
    },
    async devices(_b, host) {
      return devices(await store.keys(), host);
    },
    async addDevice(b, host) {
      const key = readNewKey(b, host, sign, same);
      if (!key) throw new HttpError(400, 'This device could not be added. Please try again');
      const list = await store.changeKeys((now) => {
        if (now.length >= MAX_DEVICES) throw new HttpError(400, 'Too many devices. Please remove an old one first');
        return [...now.filter((k) => k.id !== key.id), key];
      });
      return devices(list, host);
    },
    async removeDevice(b, host) {
      return devices(await store.changeKeys((now) => now.filter((k) => k.id !== b.id)), host);
    },
    async image(b) {
      const m = DATA_URL.exec(b.data ?? '');
      if (!m) throw new HttpError(400, 'This photo type is not supported');
      const buf = Buffer.from(m[2], 'base64');
      const name = createHash('sha256').update(buf).digest('hex').slice(0, 16);
      const path = `/images/edited/${name}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
      return { path, blob: await store.image(path, buf) };
    },
    async save(b) {
      const images = b.images ?? [];
      if (!validEdits(b.edits)) throw new HttpError(400, 'The changes could not be read');
      if (!Array.isArray(images) || !images.every((i) => IMAGE_PATH.test(i?.path) && /^[0-9a-f]{40}$/.test(i?.blob)))
        throw new HttpError(400, 'The photos could not be read');
      return { version: await store.commit(b.edits, String(b.version ?? ''), images) };
    },
  };

  const OPEN = ['login', 'challenge', 'fingerprint']; // everything else needs a login first

  return async ({ method, origin, host, token, body }) => {
    try {
      if (!password || !secret) throw new HttpError(503, 'The editor is not set up yet: EDITOR_PASSWORD or GITHUB_TOKEN is missing on the server');
      let sameSite = false;
      try {
        sameSite = new URL(origin).host === host;
      } catch {
        /* missing or bad Origin */
      }
      if (method !== 'POST' || !sameSite || !isObj(body)) throw new HttpError(403, 'Not allowed');
      if (!Object.hasOwn(actions, body.action)) throw new HttpError(400, 'Unknown request');
      if (!OPEN.includes(body.action)) check(token);
      return { status: 200, body: await actions[body.action](body, host) };
    } catch (e) {
      if (e instanceof HttpError) return { status: e.status, body: { error: e.message } };
      console.error('[editor]', e);
      return { status: 500, body: { error: 'Something went wrong on the server' } };
    }
  };
}

export const CONFLICT = 'The website was changed somewhere else. Exit, log in again and redo your last changes';
