import { lookupSources } from '../_lib/geo.js';
import { ipParam, reply } from '../_lib/http.js';

export async function onRequestGet({ request }) {
  const ip = ipParam(request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return reply({ sources: await lookupSources(ip) }, 200, 'public, max-age=60');
}