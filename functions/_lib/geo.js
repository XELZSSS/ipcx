import { elapsed, json } from './upstream.js';
import { stripAsn } from '../../shared/format.js';

const coords = (lat, lon) => {
  const x = Number(lat);
  const y = Number(lon);
  return Number.isFinite(x) && Number.isFinite(y) ? `${x.toFixed(4)}, ${y.toFixed(4)}` : '';
};

const SOURCES = [
  {
    id: 'ipsb',
    label: 'ip.sb',
    load: (ip) => json(`https://api.ip.sb/geoip/${ip}`, { cacheTtl: 3600 }),
    read: (data) => {
      if (!data.country_code) throw new Error('not_found');
      return {
        ip: data.ip,
        countryCode: data.country_code,
        countryName: data.country,
        region: data.region,
        city: data.city,
        asn: data.asn ? `AS${data.asn}` : '',
        org: data.asn_organization || data.organization || data.isp || '',
        coords: coords(data.latitude, data.longitude),
        timezone: data.timezone || '',
        hostname: '',
      };
    },
  },
  {
    id: 'geojs',
    label: 'geojs.io',
    load: (ip) => json(`https://get.geojs.io/v1/ip/geo/${ip}.json`, { cacheTtl: 3600 }),
    read: (data) => {
      if (!data.country_code && !data.asn) throw new Error('not_found');
      return {
        ip: data.ip,
        countryCode: data.country_code,
        countryName: data.country || '',
        region: data.region || '',
        city: data.city || '',
        asn: data.asn ? `AS${data.asn}` : '',
        org: stripAsn(data.organization) || data.organization_name || '',
        coords: coords(data.latitude, data.longitude),
        timezone: data.timezone || '',
        hostname: '',
      };
    },
  },
];

export const lookupSources = (ip) =>
  Promise.all(
    SOURCES.map(async (source) => {
      const started = performance.now();
      try {
        return { id: source.id, label: source.label, ...source.read(await source.load(ip)), ms: elapsed(started) };
      } catch (error) {
        return { id: source.id, label: source.label, ms: elapsed(started), error: error.message };
      }
    }),
  );

export async function lookupPrimary(ip) {
  const started = performance.now();
  let failure;
  for (const source of SOURCES) {
    try {
      return { id: source.id, label: source.label, ...source.read(await source.load(ip)), ms: elapsed(started) };
    } catch (error) {
      failure = error;
    }
  }
  return { id: 'ipsb', label: 'ip.sb', ms: elapsed(started), error: failure?.message || 'lookup_failed' };
}
