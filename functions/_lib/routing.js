import { elapsed, json, stat } from './upstream.js';

const KIND = { left: 'upstream', right: 'downstream', mutual: 'peer' };
const EMPTY_PEERS = { peers: [], counts: {} };

async function readRpki(asn, prefix) {
  try {
    const { data } = await json(stat('rpki-validation', `AS${asn}`, `&prefix=${encodeURIComponent(prefix)}`), { timeout: 6000 });
    return {
      status: data.status || 'unknown',
      validator: data.validator || '',
      roas: (data.validating_roas || []).map((roa) => `AS${roa.origin} ${roa.prefix} ≤/${roa.max_length}`),
    };
  } catch (error) {
    return { status: 'unknown', error: error.message, roas: [] };
  }
}

export async function fetchRouting(ip) {
  const started = performance.now();
  try {
    const { data } = await json(stat('prefix-overview', ip), { timeout: 7000 });
    const asn = data.asns?.[0]?.asn;
    const [rpki, neighbours] = await Promise.all([
      data.resource && asn ? readRpki(asn, data.resource) : null,
      asn ? fetchNeighbours(`AS${asn}`) : EMPTY_PEERS,
    ]);
    return {
      ms: elapsed(started),
      prefix: data.resource,
      announced: data.announced,
      asns: data.asns || [],
      block: data.block || null,
      related: data.related_prefixes || [],
      rpki,
      neighbours,
    };
  } catch (error) {
    return { error: error.message, neighbours: EMPTY_PEERS };
  }
}

export async function fetchRoutingHistory(ip) {
  const started = performance.now();
  try {
    const { data } = await json(stat('routing-history', ip, '&max_rows=30'), { timeout: 9000 });
    const rows = [];
    (data.by_origin || []).forEach(({ origin, prefixes }) => {
      (prefixes || []).forEach(({ prefix, timelines }) => {
        const times = (timelines || []).filter((item) => item.starttime);
        if (!times.length) return;
        rows.push({
          asn: `AS${origin}`,
          prefix,
          start: times.map((item) => item.starttime).sort()[0],
          end: times.map((item) => item.endtime || '').sort().reverse()[0],
        });
      });
    });
    rows.sort((a, b) => (a.end < b.end ? 1 : a.end > b.end ? -1 : 0));
    return { ms: elapsed(started), rows: rows.slice(0, 10), total: rows.length, since: data.query_starttime || '' };
  } catch (error) {
    return { error: error.message };
  }
}

export async function fetchNeighbours(asn) {
  try {
    const { data } = await json(stat('asn-neighbours', asn), { timeout: 9000 });
    const peers = [...(data.neighbours || [])]
      .sort((a, b) => b.power - a.power)
      .slice(0, 10)
      .map((entry) => ({
        asn: `AS${entry.asn}`,
        kind: KIND[entry.type] || 'uncertain',
        power: entry.power,
        peers: entry.v4_peers + entry.v6_peers,
      }));
    return { counts: data.neighbour_counts || {}, peers };
  } catch (error) {
    return { error: error.message, peers: [], counts: {} };
  }
}

export async function fetchAsnProfile(asn) {
  const started = performance.now();
  try {
    const [overview, prefixes, neighbours] = await Promise.all([
      json(stat('as-overview', asn), { timeout: 8000 }),
      json(stat('announced-prefixes', asn), { timeout: 9000 }),
      fetchNeighbours(asn),
    ]);
    return {
      ms: elapsed(started),
      asn: asn.toUpperCase(),
      holder: overview.data.holder || '',
      announced: overview.data.announced,
      block: overview.data.block || null,
      prefixes: (prefixes.data.prefixes || []).map((entry) => entry.prefix),
      neighbours,
    };
  } catch (error) {
    return { error: error.message, asn: asn.toUpperCase() };
  }
}