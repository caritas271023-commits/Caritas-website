// Dev-server half of the page editor: receives the edits from the browser and writes them into the project.
//   texts / rows -> src/data/productPageEdits.json   (bundled by `npm run build`)
//   new photos   -> public/images/edited/<hash>.webp
// Only exists while `npm run dev` is running; nothing of it is in the published site.
import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const MAX_BODY = 60 * 1024 * 1024;
const DATA_URL = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function check(e) {
  const pair = (v) => isObj(v) && typeof v.from === 'string' && typeof v.to === 'string';
  return (
    isObj(e) &&
    isObj(e.texts) && Object.values(e.texts).every(pair) &&
    isObj(e.images) && Object.values(e.images).every(pair) &&
    isObj(e.hidden) && Object.values(e.hidden).every((v) => typeof v === 'string') &&
    Array.isArray(e.dups) && e.dups.every((d) => isObj(d) && ['src', 'id', 'sig'].every((k) => typeof d[k] === 'string'))
  );
}

async function readBody(req) {
  const parts = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw new Error('Photos are too large to save together');
    parts.push(c);
  }
  return Buffer.concat(parts).toString('utf8');
}

export function pageEditor() {
  let root = process.cwd();
  const file = () => path.join(root, 'src/data/productPageEdits.json');
  return {
    name: 'caritas-page-editor',
    apply: 'serve',
    configResolved(c) {
      root = c.root;
    },
    // the browser already shows what it saved, so no hot reload for this file
    handleHotUpdate(ctx) {
      if (path.resolve(ctx.file) === file()) return [];
    },
    configureServer(server) {
      server.middlewares.use('/__page-editor/save', async (req, res) => {
        const reply = (code, body) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(body));
        };
        // only our own page may write, not some other website open in the same browser
        let sameSite = false;
        try {
          sameSite = new URL(req.headers.origin ?? '').host === req.headers.host;
        } catch {
          /* no / bad Origin */
        }
        if (req.method !== 'POST' || !sameSite || !String(req.headers['content-type']).startsWith('application/json'))
          return reply(403, { error: 'Not allowed' });
        try {
          const edits = JSON.parse(await readBody(req));
          if (!check(edits)) return reply(400, { error: 'Invalid data' });
          for (const img of Object.values(edits.images)) {
            if (img.to.startsWith('/images/')) continue;
            const m = DATA_URL.exec(img.to);
            if (!m) return reply(400, { error: 'Unsupported photo' });
            const buf = Buffer.from(m[2], 'base64');
            const name = `${createHash('sha1').update(buf).digest('hex').slice(0, 16)}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
            const dir = path.join(root, 'public/images/edited');
            await mkdir(dir, { recursive: true });
            await writeFile(path.join(dir, name), buf);
            img.to = `/images/edited/${name}`;
          }
          // write beside, then swap, so a crash can never leave half a file
          const clean = { texts: edits.texts, images: edits.images, dups: edits.dups, hidden: edits.hidden };
          await writeFile(`${file()}.tmp`, `${JSON.stringify(clean, null, 2)}\n`);
          await rename(`${file()}.tmp`, file());
          reply(200, clean);
        } catch (err) {
          reply(500, { error: err instanceof Error ? err.message : 'Save failed' });
        }
      });
    },
  };
}
