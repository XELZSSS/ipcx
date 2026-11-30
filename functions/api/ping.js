import { isReserved } from '../../shared/format.js';
import { ipParam, param, reply } from '../_lib/http.js';
import { createPing, readPing } from '../_lib/ping.js';

export async function onRequestGet({ request }) {
  const id = param(request, 'id');
  try {
    if (id) {
      if (!/^[0-9a-z-]{8,64}$/i.test(id)) return reply({ error: 'invalid_id' }, 400);
      return reply(await readPing(id));
    }
    const ip = ipParam(request);
    if (!ip) return reply({ error: 'invalid_ip' }, 400);
    if (isReserved(ip)) return reply({ error: 'reserved_target' }, 400);
    return reply(await createPing(ip));
  } catch (error) {
    return reply({ error: 'upstream_failed', detail: error.message }, 502);
  }
}