import { createPing, readPing } from '../_lib/ping.js';
import { param, reply } from '../_lib/http.js';
import { isDomain, isReserved, isValidIp } from '../../shared/format.js';

const ID = /^[0-9a-z-]{8,64}$/i;

export async function onRequestGet({ request }) {
  const id = param(request, 'id');
  try {
    if (id) {
      if (!ID.test(id)) return reply({ error: 'invalid_id' }, 400);
      return reply(await readPing(id));
    }
    const target = (param(request, 'target') || param(request, 'ip')).toLowerCase();
    if (!isValidIp(target) && !isDomain(target)) return reply({ error: 'invalid_target' }, 400);
    if (isValidIp(target) && isReserved(target)) return reply({ error: 'reserved_target' }, 400);
    return reply(await createPing(target));
  } catch (error) {
    if (error.status === 429) return reply({ error: 'rate_limited' }, 429);
    return reply({ error: 'upstream_failed' }, 502);
  }
}
