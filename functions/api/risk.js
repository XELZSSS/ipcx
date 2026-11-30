import { ipParam, reply } from '../_lib/http.js';
import { fetchIpQuery } from '../_lib/threat.js';

export async function onRequestGet({ request }) {
  const ip = ipParam(request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return reply(await fetchIpQuery(ip), 200, 'public, max-age=60');
}