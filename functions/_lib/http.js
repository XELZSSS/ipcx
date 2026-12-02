import { isValidIp } from '../../shared/format.js';

export const reply = (body, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  });

export const param = (request, name) => (new URL(request.url).searchParams.get(name) || '').trim();

export function ipParam(request) {
  const ip = param(request, 'ip').toLowerCase();
  return isValidIp(ip) ? ip : '';
}

const failed = (value) =>
  Array.isArray(value)
    ? value.some(failed)
    : Boolean(value) && typeof value === 'object' && ('error' in value ? Boolean(value.error) : Object.values(value).some(failed));

export async function cached(context, ttl, load) {
  const store = globalThis.caches?.default;
  const key = new URL(context.request.url).toString();
  const hit = store && (await store.match(key));
  if (hit) return hit;

  const body = await load().catch((error) => ({ error: error.message || 'upstream_failed' }));
  const degraded = failed(body);
  const response = reply(body, 200, degraded ? 'no-store' : `public, max-age=${ttl}`);
  if (store && !degraded) context.waitUntil(store.put(key, response.clone()));
  return response;
}