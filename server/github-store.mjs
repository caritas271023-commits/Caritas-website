// Saves edits as one commit on GitHub; the hosting then rebuilds the site by itself.
import { CONFLICT, EDITS_FILE, HttpError, gitSha, toFile } from './editor-core.mjs';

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
  const read = async (ref) => {
    const f = await gh('GET', `/contents/${EDITS_FILE}?ref=${ref}`);
    return { edits: JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')), version: f.sha };
  };

  return {
    load: () => read(branch),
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
