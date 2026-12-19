// Vercel function: /api/editor. Needs EDITOR_PASSWORD and GITHUB_TOKEN in the project settings.
import { editorApi } from '../server/editor-core.mjs';
import { githubStore } from '../server/github-store.mjs';

const handle = editorApi({
  password: process.env.EDITOR_PASSWORD,
  // signs the login; never leaves the server
  secret: process.env.EDITOR_SECRET || process.env.GITHUB_TOKEN,
  store: githubStore({
    token: process.env.GITHUB_TOKEN,
    repo: process.env.GITHUB_REPO || 'caritas271023-commits/Caritas-website',
  }),
});

export default async function handler(req, res) {
  let body = null;
  try {
    body = req.body;
  } catch {
    /* not JSON */
  }
  const out = await handle({
    method: req.method,
    origin: req.headers.origin,
    host: req.headers['x-forwarded-host'] || req.headers.host,
    token: req.headers['x-editor-token'],
    body,
  });
  res.setHeader('Cache-Control', 'no-store');
  res.status(out.status).json(out.body);
}
