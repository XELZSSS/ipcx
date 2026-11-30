import { fetchBlacklists } from '../_lib/dns.js';
import { cached, ipParam, reply } from '../_lib/http.js';
import { fetchFfraud, fetchIpQuery, fetchStopForumSpam, fetchTor } from '../_lib/threat.js';

export async function onRequestGet(context) {
  const ip = ipParam(context.request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return cached(context, 60, async () => {
    const [tor, ipquery, ffraud, sfs, blacklists] = await Promise.all([
      fetchTor(ip),
      fetchIpQuery(ip),
      fetchFfraud(ip),
      fetchStopForumSpam(ip),
      fetchBlacklists(ip),
    ]);
    return { tor, ipquery, ffraud, sfs, blacklists };
  });
}