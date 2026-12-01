import { GLOBALPING_COUNTRIES, GLOBALPING_URL } from '../../shared/config.js';
import { json } from './upstream.js';

export async function createPing(target) {
  const created = await json(GLOBALPING_URL, {
    timeout: 15000,
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({
      type: 'ping',
      target,
      limit: GLOBALPING_COUNTRIES.length,
      locations: GLOBALPING_COUNTRIES.map((country) => ({ country })),
    }),
    cacheTtl: 0,
    attempts: 1,
  });
  if (created.error) throw new Error(created.error.type || 'measurement_failed');
  return { id: created.id };
}

export async function readPing(id) {
  const data = await json(`${GLOBALPING_URL}/${id}`, { timeout: 10000, cacheTtl: 0 });
  if (data.status !== 'finished') return { status: data.status };
  const probes = (data.results || []).map((probe) => ({
    country: probe.probe?.country || '',
    city: probe.probe?.city || '',
    network: probe.probe?.network || '',
    asn: probe.probe?.asn ? `AS${probe.probe.asn}` : '',
    status: probe.result?.status || '',
    ip: probe.result?.resolvedAddress || '',
    avg: probe.result?.stats?.avg ?? null,
    loss: probe.result?.stats?.loss ?? null,
  }));
  const alive = probes.filter((probe) => probe.avg != null);
  const ordered = [...probes].sort((left, right) => (left.avg ?? 9999) - (right.avg ?? 9999));
  const ips = [...new Set(ordered.map((probe) => probe.ip).filter(Boolean))];
  return {
    status: 'finished',
    probes: ordered,
    ips,
    split: ips.length > 1,
    reachable: alive.length,
    total: probes.length,
    fastest: ordered[0] || null,
    slowest: ordered[ordered.length - 1] || null,
  };
}
