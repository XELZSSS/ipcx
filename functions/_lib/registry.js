import { RDAP_BOOTSTRAP, RDAP_FALLBACK } from '../../shared/config.js';
import { elapsed, json } from './upstream.js';
import { ipv4Long, ipv6Big, isV6 } from '../../shared/format.js';

const RIR = {
  'rdap.arin.net': 'ARIN',
  'rdap.db.ripe.net': 'RIPE NCC',
  'rdap.apnic.net': 'APNIC',
  'rdap.lacnic.net': 'LACNIC',
  'rdap.afrinic.net': 'AFRINIC',
};

const spans = (address, cidr) => {
  const [base, raw] = cidr.split('/');
  const bits = Number(raw);
  if (isV6(address) !== isV6(base)) return false;
  if (!isV6(address)) {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return ((ipv4Long(address) & mask) >>> 0) === ((ipv4Long(base) & mask) >>> 0);
  }
  const full = (1n << 128n) - 1n;
  const mask = bits === 0 ? 0n : (full << BigInt(128 - bits)) & full;
  return (ipv6Big(address) & mask) === (ipv6Big(base) & mask);
};

const rdapBase = async (ip) => {
  const { services } = await json(isV6(ip) ? RDAP_BOOTSTRAP.v6 : RDAP_BOOTSTRAP.v4, { cacheTtl: 86400, timeout: 8000 });
  const match = services
    .filter(([prefixes]) => prefixes.some((prefix) => spans(ip, prefix)))
    .map(([prefixes, urls]) => ({
      bits: Math.max(...prefixes.map((prefix) => Number(prefix.split('/')[1]))),
      base: (urls.find((url) => url.startsWith('https://')) || '').replace(/\/?$/, '/'),
    }))
    .sort((left, right) => right.bits - left.bits)[0];
  return match?.base || RDAP_FALLBACK;
};

const readVcard = (entity) => {
  const card = (entity.vcardArray || [])[1] || [];
  return {
    name: card.find(([key]) => key === 'fn')?.[3] || '',
    emails: card.filter(([key]) => key === 'email').map(([, , , value]) => String(value).replace(/^mailto:/i, '')),
  };
};

const walkEntities = (entities, collected = []) => {
  (entities || []).forEach((entity) => {
    const { name, emails } = readVcard(entity);
    collected.push({ handle: entity.handle || '', roles: entity.roles || [], name, emails });
    walkEntities(entity.entities, collected);
  });
  return collected;
};

export async function fetchRegistry(ip) {
  const started = performance.now();
  try {
    const base = await rdapBase(ip);
    const data = await json(`${base}ip/${ip}`, {
      cacheTtl: 600,
      timeout: 9000,
      headers: { accept: 'application/rdap+json' },
    });
    const entities = walkEntities(data.entities);
    const events = data.events || [];
    const eventOf = (action) => events.find((event) => event.eventAction === action)?.eventDate || '';
    return {
      ms: elapsed(started),
      rir: RIR[new URL(base).hostname] || '',
      handle: data.handle || '',
      name: data.name || '',
      range: data.startAddress && data.endAddress ? `${data.startAddress} – ${data.endAddress}` : '',
      ipVersion: data.ipVersion || '',
      type: data.type || '',
      country: data.country || '',
      status: data.status || [],
      registered: eventOf('registration'),
      changed: eventOf('last changed'),
      holders: entities.filter((entry) => entry.name).map((entry) => entry.name),
      abuse: [...new Set(entities.flatMap((entry) => entry.emails))],
      remark: data.remarks?.[0]?.description?.join(' ') || '',
    };
  } catch (error) {
    return { error: error.message };
  }
}
