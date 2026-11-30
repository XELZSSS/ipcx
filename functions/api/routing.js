import { cached, ipParam, reply } from '../_lib/http.js';
import { fetchRouting, fetchRoutingHistory } from '../_lib/routing.js';

export async function onRequestGet(context) {
  const ip = ipParam(context.request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);

  return cached(context, 60, async () => {
    const [routing, history] = await Promise.all([fetchRouting(ip), fetchRoutingHistory(ip)]);
    const { neighbours = { peers: [], counts: {} }, ...record } = routing;
    return { routing: record, history, neighbours };
  });
}