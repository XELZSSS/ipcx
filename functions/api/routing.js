import { ipParam, reply } from '../_lib/http.js';
import { fetchNeighbours, fetchRouting, fetchRoutingHistory } from '../_lib/routing.js';

export async function onRequestGet({ request }) {
  const ip = ipParam(request);
  if (!ip) return reply({ error: 'invalid_ip' }, 400);

  const [routing, history] = await Promise.all([fetchRouting(ip), fetchRoutingHistory(ip)]);
  const asn = routing.error ? '' : `AS${routing.asns?.[0]?.asn ?? ''}`;
  const neighbours = asn.length > 2 ? await fetchNeighbours(asn) : { peers: [], counts: {} };

  return reply({ routing, history, neighbours }, 200, 'public, max-age=60');
}