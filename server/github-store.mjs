// Saves edits as one commit on GitHub; the hosting then rebuilds the site by itself.
import { CONFLICT, EDITS_FILE, HttpError, KEYS_FILE, gitSha, toFile } from './editor-core.mjs';

// a key is often pasted with a space, a line break, quotes or its name in front
const cleanKey = (v) => String(v ?? '').replace(/[\s"'`]/g, '').replace(/^(GITHUB_TOKEN=|Bearer)/i, '');

function keyProblem(status, token) {
  if (!token) return 'GITHUB_TOKEN is missing on the server';
  if (status !== 401) return 'The GitHub key has no write access. It needs Contents: Read and write for this repository';
  if (!/^(github_pat_|ghp_)/.test(token)) return 'The value in GITHUB_TOKEN is not a GitHub key. A key starts with github_pat_';
  return 'GitHub says the key in GITHUB_TOKEN is wrong, incomplete or expired. Make a new key, save it and redeploy';
}

export function githubStore({ token: rawToken, repo, branch = 'main', api = 'https://api.github.com' }) {
  const token = cleanKey(rawToken);
  const gh = async (method, path, body) => {
    const r = await fetch(`${api}/repos/${repo}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'website-editor',
      },
      body: body && JSON.stringify(body),
    });
    const json = await r.json().catch(() => ({}));
    if (r.ok) return json;
    console.error('[editor] GitHub', r.status, method, path, json.message);
    if (r.status === 401 || r.status === 403 || r.status === 404)
      throw new HttpError(502, keyProblem(r.status, token));
    throw Object.assign(new HttpError(502, 'GitHub could not save the change. Please try again'), { github: r.status });
  };
  const readJson = async (file, ref) => {
    const f = await gh('GET', `/contents/${file}?ref=${ref}`);
    return { json: JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')), sha: f.sha };
  };
  const read = async (ref) => {
    const { json, sha } = await readJson(EDITS_FILE, ref);
    return { edits: json, version: sha };
  };
  // fingerprint login is open to everybody, so do not ask GitHub again for every single try
  let known = { list: [], until: 0 };
  const remember = (list) => {
    known = { list, until: Date.now() + 5000 };
    return list;
  };

  return {
    load: () => read(branch),
    keys: async () => (known.until > Date.now() ? known.list : remember((await readJson(KEYS_FILE, branch)).json)),
    async changeKeys(change) {
      const { json, sha } = await readJson(KEYS_FILE, branch);
      const list = change(json);
      await gh('PUT', `/contents/${KEYS_FILE}`, {
        message: 'Update fingerprint devices of the page editor',
        content: Buffer.from(toFile(list)).toString('base64'),
        sha,
        branch,
      });
      return remember(list);
    },
    image: async (_path, buf) => (await gh('POST', '/git/blobs', { content: buf.toString('base64'), encoding: 'base64' })).sha,
    async commit(edits, version, images) {
      const content = toFile(edits);
      for (let attempt = 0; ; attempt++) {
        const head = (await gh('GET', `/git/ref/heads/${branch}`)).object.sha;
        if ((await read(head)).version !== version) throw new HttpError(409, CONFLICT);
        const base = await gh('GET', `/git/commits/${head}`);
        const tree = await gh('POST', '/git/trees', {
          base_tree: base.tree.sha,
          tree: [
            { path: EDITS_FILE, mode: '100644', type: 'blob', content },
            ...images.map((i) => ({ path: `public${i.path}`, mode: '100644', type: 'blob', sha: i.blob })),
          ],
        });
        const commit = await gh('POST', '/git/commits', { message: 'Update website from the page editor', tree: tree.sha, parents: [head] });
        try {
          await gh('PATCH', `/git/refs/heads/${branch}`, { sha: commit.sha, force: false });
          return gitSha(content);
        } catch (e) {
          // somebody pushed code in between: build the commit again on top of it, never overwrite
          if (e.github !== 422 || attempt >= 2) throw e;
        }
      }
    },
  };
}
