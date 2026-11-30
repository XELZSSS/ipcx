import { stripAsn } from '../../shared/format.js';
import { elapsed, json } from './upstream.js';

const SOURCES = [
  {
    id: 'ipinfo',
    label: 'ipinfo.io',
    async load(ip) {
      const d = await json(`https://ipinfo.io/${ip}/json`);
      return {
        ip: d.ip,
        countryCode: d.country,
        city: d.city,
        region: d.region,
        asn: (d.org || '').split(' ')[0],
        org: stripAsn(d.org),
        hostname: d.hostname,
        coords: d.loc,
        anycast: d.anycast,
        timezone: d.timezone,
      };
    },
  },
  {
    id: 'ipapi',
    label: 'ipapi.is',
    async load(ip) {
      const d = await json(`https://api.ipapi.is/?q=${ip}`);
      return {
        ip: d.ip,
        countryCode: d.country_code,
        countryName: d.country,
        city: d.city,
        region: d.region,
        asn: (d.asn || '').split(' ')[0],
        org: stripAsn(d.asn) || d.company,
        hostname: d.hostname,
        coords: d.lat != null ? `${Number(d.lat).toFixed(4)}, ${Number(d.lon).toFixed(4)}` : '',
        reserved: d.is_bogon,
        timezone: d.timezone,
      };
    },
  },
  {
    id: 'iplocation',
    label: 'iplocation.net',
    async load(ip) {
      const d = await json(`https://api.iplocation.net/?ip=${ip}`, { timeout: 5000 });
      return { ip: d.ip, countryCode: d.country_code2, org: d.isp };
    },
  },
  {
    id: 'ip2location',
    label: 'ip2location.io',
    async load(ip) {
      const d = await json(`https://api.ip2location.io/?ip=${encodeURIComponent(ip)}`, { timeout: 8000 });
      if (d.error) throw new Error(d.error.error_message || 'upstream error');
      return {
        ip: d.ip,
        countryCode: d.country_code,
        countryName: d.country_name,
        city: d.city_name,
        region: d.region_name,
        asn: d.asn ? `AS${d.asn}` : '',
        org: d.as,
        coords: d.latitude != null ? `${Number(d.latitude).toFixed(4)}, ${Number(d.longitude).toFixed(4)}` : '',
      };
    },
  },
];

export async function lookupSources(ip) {
  return Promise.all(
    SOURCES.map(async (source) => {
      const started = performance.now();
      try {
        const data = await source.load(ip);
        return { id: source.id, label: source.label, ms: elapsed(started), ...data };
      } catch (error) {
        return { id: source.id, label: source.label, ms: elapsed(started), error: error.message };
      }
    }),
  );
}