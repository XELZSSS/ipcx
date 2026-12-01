import { fetchDns, fetchLists } from '../_lib/dns.js';
import { cached, ipParam, reply } from '../_lib/http.js';

export async function onRequestGet(context) {
  const ip = ipParam(context.request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return cached(context, 60, async () => {
    const [dns, lists] = await Promise.all([fetchDns(ip), fetchLists(ip)]);
    return { ...dns, lists };
  });
}