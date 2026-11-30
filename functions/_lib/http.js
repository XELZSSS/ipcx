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