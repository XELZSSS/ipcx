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

export async function cached(context, ttl, load) {
  const store = globalThis.caches?.default;
  const key = new URL(context.request.url).toString();
  const hit = store && (await store.match(key));
  if (hit) return hit;

  const body = await load();
  const response = reply(body, 200, `public, max-age=${ttl}`);
  if (store && !JSON.stringify(body).includes('"error"')) context.waitUntil(store.put(key, response.clone()));
  return response;
}