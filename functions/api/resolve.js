import { resolveDomain } from '../_lib/dns.js';
import { param, reply } from '../_lib/http.js';
import { isDomain } from '../../shared/format.js';

export async function onRequestGet({ request }) {
  const domain = param(request, 'domain').toLowerCase();
  if (!isDomain(domain)) return reply({ error: 'invalid_domain' }, 400);
  return reply(await resolveDomain(domain), 200, 'public, max-age=60');
}