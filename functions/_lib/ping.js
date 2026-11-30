import { GLOBALPING_COUNTRIES } from '../../shared/config.js';
import { json } from './upstream.js';

const ENDPOINT = 'https://api.globalping.io/v1/measurements';

export async function createPing(ip) {
  const created = await json(ENDPOINT, {
    timeout: 15000,
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({
      type: 'ping',
      target: ip,
      limit: GLOBALPING_COUNTRIES.length,
      locations: GLOBALPING_COUNTRIES.map((country) => ({ country })),
    }),
    cacheTtl: 0,
    attempts: 1,
  });
  return { id: created.id };
}

export async function readPing(id) {
  const measurement = await json(`${ENDPOINT}/${id}`, { timeout: 10000, cacheTtl: 0 });
  if (measurement.status !== 'finished') return { status: measurement.status };

  const probes = (measurement.results || []).map(({ probe, result }) => ({
    country: probe.country,
    city: probe.city,
    network: probe.network,
    asn: `AS${probe.asn}`,
    status: result.status,
    avg: result.stats?.avg ?? null,
    loss: result.stats?.loss ?? null,
  }));
  const alive = probes.filter((probe) => probe.status === 'finished' && probe.avg != null);
  const ordered = [...alive].sort((a, b) => a.avg - b.avg);

  return {
    status: 'finished',
    probes: [...probes].sort((a, b) => (a.avg ?? 9999) - (b.avg ?? 9999)),
    reachable: alive.length,
    total: probes.length,
    fastest: ordered[0] || null,
    slowest: ordered[ordered.length - 1] || null,
  };
}