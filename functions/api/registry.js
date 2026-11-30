import { ipParam, reply } from '../_lib/http.js';
import { fetchAbuseContact, fetchRegistry } from '../_lib/registry.js';

export async function onRequestGet({ request }) {
  const ip = ipParam(request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  const [registry, abuse] = await Promise.all([fetchRegistry(ip), fetchAbuseContact(ip)]);
  return reply({ registry, abuse }, 200, 'public, max-age=60');
}