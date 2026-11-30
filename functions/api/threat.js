import { fetchBlacklists } from '../_lib/dns.js';
import { ipParam, reply } from '../_lib/http.js';
import { fetchFfraud, fetchIpQuery, fetchStopForumSpam, fetchTor } from '../_lib/threat.js';

export async function onRequestGet({ request }) {
  const ip = ipParam(request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  const [tor, ipquery, ffraud, sfs, blacklists] = await Promise.all([
    fetchTor(ip),
    fetchIpQuery(ip),
    fetchFfraud(ip),
    fetchStopForumSpam(ip),
    fetchBlacklists(ip),
  ]);
  return reply({ tor, ipquery, ffraud, sfs, blacklists }, 200, 'public, max-age=60');
}