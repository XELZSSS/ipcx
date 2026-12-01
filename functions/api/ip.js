import { reply } from '../_lib/http.js';

export async function onRequestGet({ request }) {
  const cf = request.cf || {};
  return reply({
    ip: request.headers.get('cf-connecting-ip') || '',
    countryCode: cf.country || '',
    city: cf.city || '',
    region: cf.region || '',
    coords: cf.latitude && cf.longitude ? `${cf.latitude}, ${cf.longitude}` : '',
    timezone: cf.timezone || '',
    asn: cf.asn ? `AS${cf.asn}` : '',
    org: cf.asOrganization || '',
  });
}