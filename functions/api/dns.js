import { fetchBlacklists, fetchDnsCross, fetchPtr } from '../_lib/dns.js';
import { cached, ipParam, reply } from '../_lib/http.js';

export async function onRequestGet(context) {
  const ip = ipParam(context.request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return cached(context, 60, async () => {
    const [dns, dnsCross, blacklists] = await Promise.all([fetchPtr(ip), fetchDnsCross(ip), fetchBlacklists(ip)]);
    return { dns, dnsCross, blacklists };
  });
}