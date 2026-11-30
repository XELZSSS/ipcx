import { cached, param, reply } from '../_lib/http.js';
import { fetchAsnProfile } from '../_lib/routing.js';
import { isAsn } from '../../shared/format.js';

export async function onRequestGet(context) {
  const asn = param(context.request, 'asn').toUpperCase();
  if (!isAsn(asn)) return reply({ error: 'invalid_asn' }, 400);
  return cached(context, 60, () => fetchAsnProfile(asn));
}