import { BGPKIT_URL, ASNDROP_URL } from '../../shared/config.js';
import { elapsed, json } from './upstream.js';

const EMPTY_PEERS = { peers: [], counts: {} };
const short = (asn) => String(asn).replace(/^as/i, '');

const neighbours = async (asn) => {
  const data = await json(`${BGPKIT_URL}/routing/as2rel?asn=${asn}&page_size=12`, { cacheTtl: 600, timeout: 8000 });
  return {
    counts: data.summary,
    peers: data.data
      .map((row) => ({
        asn: `AS${row.other_asn}`,
        relation: row.relation,
        power: row.families.reduce((total, item) => total + item.adj_peers, 0),
      }))
      .sort((left, right) => right.power - left.power),
  };
};

const asndropCache = new Map();

const inAsndrop = async (asn) => {
  const list = await json(ASNDROP_URL, { cacheTtl: 3600, timeout: 8000 });
  const stamp = `${list.length}:${list[list.length - 1]?.asn}`;
  let entry = asndropCache.get(ASNDROP_URL);
  if (!entry || entry.stamp !== stamp) {
    entry = { stamp, asns: new Set(list.map((item) => item.asn)) };
    asndropCache.set(ASNDROP_URL, entry);
  }
  return entry.asns.has(Number(asn));
};

export async function fetchRouting(ip) {
  const started = performance.now();
  try {
    const address = await json(`${BGPKIT_URL}/routing/addresses?ip=${ip}`, { cacheTtl: 300, timeout: 7000 });
    const asn = address.asn?.asn;
    const prefix = address.asn?.prefix;
    const [rpki, peers, asndrop, profile, irr] = await Promise.all([
      prefix && asn
        ? json(`${BGPKIT_URL}/rpki/rov?prefix=${encodeURIComponent(prefix)}&asn=${asn}`, { cacheTtl: 3600, timeout: 7000 }).catch(
            (error) => ({ error: error.message }),
          )
        : null,
      asn ? neighbours(asn).catch((error) => ({ ...EMPTY_PEERS, error: error.message })) : EMPTY_PEERS,
      asn ? inAsndrop(asn).catch(() => false) : false,
      prefix
        ? json(`${BGPKIT_URL}/routing/prefixes/profile?prefix=${encodeURIComponent(prefix)}`, { cacheTtl: 600, timeout: 8000 }).catch(() => null)
        : null,
      prefix
        ? json(`${BGPKIT_URL}/routing/irr-objects?prefix=${encodeURIComponent(prefix)}&limit=5`, { cacheTtl: 1800, timeout: 8000 }).catch(() => null)
        : null,
    ]);
    const facts = profile?.sections?.facts?.data || null;
    const origins = (profile?.sections?.origins?.data || []).map((origin) => ({
      asn: `AS${origin.asn}`,
      name: origin.name || '',
      country: origin.country || '',
      observations: origin.observations || 0,
    }));
    const roas = profile?.sections?.roa?.data?.objects || [];
    return {
      ms: elapsed(started),
      prefix: prefix || '',
      asn: asn || 0,
      holder: address.asn?.name || '',
      country: address.country || '',
      announced: Boolean(prefix),
      rpki: {
        status: rpki?.result || 'unknown',
        date: rpki?.date || '',
        validator: 'bgpkit',
        error: rpki?.error,
      },
      observed: {
        count: facts?.n_origins || origins.length,
        moas: Boolean(facts?.moas),
        origins: origins.slice(0, 4),
      },
      roa: {
        count: roas.length,
        maxLen: roas[0] ? (roas[0].max_len_min === roas[0].max_len_max ? `/${roas[0].max_len_min}` : `/${roas[0].max_len_min}-${roas[0].max_len_max}`) : '',
        ta: roas[0]?.ta || '',
        since: roas[0]?.first_seen || '',
      },
      irr: {
        total: irr?.total || 0,
        rows: (irr?.data || []).map((row) => ({ source: row.source || '', origin: row.origin || '', modified: row.last_modified || '' })).slice(0, 4),
      },
      neighbours: peers,
      asndrop,
    };
  } catch (error) {
    return { error: error.message, neighbours: EMPTY_PEERS };
  }
}

export async function fetchAsnProfile(asn) {
  const started = performance.now();
  const id = short(asn);
  try {
    const [meta, prefixes, peers] = await Promise.all([
      json(`${BGPKIT_URL}/routing/asns?asn=${id}`, { cacheTtl: 3600, timeout: 7000 }),
      json(`${BGPKIT_URL}/routing/asns/prefixes?asn=${id}&page_size=24`, { cacheTtl: 3600, timeout: 8000 }),
      neighbours(id).catch(() => EMPTY_PEERS),
    ]);
    const record = meta.data?.[0] || {};
    return {
      ms: elapsed(started),
      asn: `AS${id}`,
      holder: record.name || '',
      country: record.country_name || record.country || '',
      registry: record.allocation_registry || '',
      announced: prefixes.total || 0,
      asndrop: await inAsndrop(id).catch(() => false),
      prefixes: (prefixes.data || []).map((row) => row.prefix),
      neighbours: peers,
    };
  } catch (error) {
    return { error: error.message, asn: `AS${id}` };
  }
}