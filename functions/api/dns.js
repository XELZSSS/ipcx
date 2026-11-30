import { fetchBlacklists, fetchDnsCross, fetchPtr } from '../_lib/dns.js';
import { ipParam, reply } from '../_lib/http.js';

export async function onRequestGet({ request }) {
  const ip = ipParam(request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  const [dns, dnsCross, blacklists] = await Promise.all([fetchPtr(ip), fetchDnsCross(ip), fetchBlacklists(ip)]);
  return reply({ dns, dnsCross, blacklists }, 200, 'public, max-age=60');
}