import { cached, ipParam, reply } from '../_lib/http.js';
import { fetchAbuseContact, fetchRegistry } from '../_lib/registry.js';

export async function onRequestGet(context) {
  const ip = ipParam(context.request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return cached(context, 60, async () => {
    const [registry, abuse] = await Promise.all([fetchRegistry(ip), fetchAbuseContact(ip)]);
    return { registry, abuse };
  });
}