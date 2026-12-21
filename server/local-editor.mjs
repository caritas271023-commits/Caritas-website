// The same /api/editor while `npm run dev` is running: saves into the project files instead of GitHub.
// The password comes from .env.local (EDITOR_PASSWORD=...), which is not uploaded to GitHub.
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';
import { CONFLICT, EDITS_FILE, HttpError, editorApi, gitSha, toFile } from './editor-core.mjs';

const MAX_BODY = 4.5 * 1024 * 1024; // same limit as the live server

function fileStore(root) {
  const file = path.join(root, EDITS_FILE);
  const read = async () => {
    const text = await readFile(file, 'utf8');
    return { edits: JSON.parse(text), version: gitSha(text) };
  };
  const keysFile = path.join(root, '.passkeys.local.json'); // devices of this computer only, not uploaded
  const keys = async () => JSON.parse(await readFile(keysFile, 'utf8').catch(() => '[]'));
  return {
    load: read,
    keys,
    async changeKeys(change) {
      const list = change(await keys());
      await writeFile(keysFile, toFile(list));
      return list;
    },
    async image(p, buf) {
      const to = path.join(root, 'public', p);
      await mkdir(path.dirname(to), { recursive: true });
      await writeFile(to, buf);
      return '0'.repeat(40);
    },
    async commit(edits, version) {
      if ((await read()).version !== version) throw new HttpError(409, CONFLICT);
      const text = toFile(edits);
      // write beside, then swap, so a crash can never leave half a file
      await writeFile(`${file}.tmp`, text);
      await rename(`${file}.tmp`, file);
      return gitSha(text);
    },
  };
}

export function localEditor() {
  let root = process.cwd();
  return {
    name: 'caritas-local-editor',
    apply: 'serve',
    configResolved(c) {
      root = c.root;
    },
    // the editor already shows what it saved, so no hot reload for this file
    handleHotUpdate(ctx) {
      if (path.resolve(ctx.file) === path.join(root, EDITS_FILE)) return [];
    },
    configureServer(server) {
      const handle = editorApi({
        password: loadEnv('development', root, 'EDITOR_').EDITOR_PASSWORD,
        secret: randomBytes(32).toString('hex'),
        store: fileStore(root),
      });
      server.middlewares.use('/api/editor', async (req, res) => {
        const parts = [];
        let size = 0;
        for await (const c of req) if ((size += c.length) <= MAX_BODY) parts.push(c);
        let body = null;
        try {
          body = JSON.parse(Buffer.concat(parts).toString('utf8'));
        } catch {
          /* not JSON, or too large */
        }
        const out = await handle({ method: req.method, origin: req.headers.origin, host: req.headers.host, token: req.headers['x-editor-token'], body });
        res.statusCode = out.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(out.body));
      });
    },
  };
}
