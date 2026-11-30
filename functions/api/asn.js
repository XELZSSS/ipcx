import { param, reply } from '../_lib/http.js';
import { fetchAsnProfile } from '../_lib/routing.js';
import { isAsn } from '../../shared/format.js';

export async function onRequestGet({ request }) {
  const asn = param(request, 'asn').toUpperCase();
  if (!isAsn(asn)) return reply({ error: 'invalid_asn' }, 400);
  return reply(await fetchAsnProfile(asn), 200, 'public, max-age=60');
}