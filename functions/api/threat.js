import { fetchStopForumSpam, fetchTor } from '../_lib/threat.js';
import { cached, ipParam, reply } from '../_lib/http.js';

export async function onRequestGet(context) {
  const ip = ipParam(context.request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);
  return cached(context, 60, async () => {
    const [tor, sfs] = await Promise.all([fetchTor(ip), fetchStopForumSpam(ip)]);
    return { tor, sfs };
  });
}