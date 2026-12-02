import { elapsed, json } from './upstream.js';
import { stripAsn } from '../../shared/format.js';

const IPAPI = 'http://ip-api.com/json';
const FIELDS = 'status,message,country,countryCode,regionName,city,lat,lon,timezone,isp,org,as,asname,reverse,proxy,hosting,mobile';

export async function fetchNetwork(ip) {
  const started = performance.now();
  try {
    const data = await json(`${IPAPI}/${ip}?fields=${FIELDS}`, { cacheTtl: 0, attempts: 2 });
    if (data.status !== 'success') throw new Error(data.message || 'lookup_failed');

    const proxy = Boolean(data.proxy);
    const hosting = Boolean(data.hosting);
    const mobile = Boolean(data.mobile);

    return {
      ms: elapsed(started),
      type: proxy ? 'proxy' : hosting ? 'hosting' : mobile ? 'mobile' : 'residential',
      proxy,
      hosting,
      mobile,
      anonymous: proxy,
      networkType: mobile ? 'Wireless' : hosting ? 'Hosting' : 'Business',
      operator: stripAsn(data.as) || data.org || data.isp || '',
      hostname: data.reverse || '',
      timezone: data.timezone || '',
    };
  } catch (error) {
    return { ms: elapsed(started), error: error.message };
  }
}
