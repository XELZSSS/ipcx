import { resolveDomain } from '../_lib/dns.js';
import { cached, param, reply } from '../_lib/http.js';
import { isDomain } from '../../shared/format.js';

export async function onRequestGet(context) {
  const domain = param(context.request, 'domain').toLowerCase();
  if (!isDomain(domain)) return reply({ error: 'invalid_domain' }, 400);
  return cached(context, 60, () => resolveDomain(domain));
}