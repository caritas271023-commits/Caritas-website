export async function call<T>(body: object, token = ''): Promise<T> {
  let r: Response;
  try {
    r = await fetch('/api/editor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Editor-Token': token },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('No connection. Please check your internet and try again');
  }
  const json = await r.json().catch(() => null);
  if (!r.ok || !json) throw new Error(json?.error ?? 'The editor is not available on this server');
  return json as T;
}
