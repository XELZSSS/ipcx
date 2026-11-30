import { DNS_RESOLVERS, DNSBL_ZONES } from '../../shared/config.js';
import { isV6, normalizeIp, reverseName } from '../../shared/format.js';
import { elapsed, json } from './upstream.js';

const DNSBL_BATCH = 3;

const answersOf = (data, type) =>
  (data.Answer || []).filter((answer) => answer.type === type).map((answer) => String(answer.data).replace(/\.$/, ''));

async function inBatches(items, size, run) {
  const output = [];
  for (let index = 0; index < items.length; index += size) {
    output.push(...(await Promise.all(items.slice(index, index + size).map(run))));
  }
  return output;
}

export async function fetchPtr(ip) {
  const name = reverseName(ip);
  const started = performance.now();
  try {
    const data = await json(`https://cloudflare-dns.com/dns-query?name=${name}&type=PTR`, {
      timeout: 5000,
      headers: { accept: 'application/dns-json' },
    });
    return { ms: elapsed(started), name, answers: answersOf(data, 12), status: data.Status };
  } catch (error) {
    return { error: error.message, name };
  }
}

export async function fetchDnsCross(ip) {
  const name = reverseName(ip);
  const resolvers = await Promise.all(
    DNS_RESOLVERS.map(async (resolver) => {
      const started = performance.now();
      try {
        const data = await json(`${resolver.endpoint}?name=${name}&type=PTR`, {
          timeout: 5000,
          headers: { accept: resolver.accept },
        });
        return { id: resolver.id, label: resolver.label, ms: elapsed(started), status: data.Status, answers: answersOf(data, 12) };
      } catch (error) {
        return { id: resolver.id, label: resolver.label, ms: elapsed(started), error: error.message, answers: [] };
      }
    }),
  );

  const names = [...new Set(resolvers.flatMap((resolver) => resolver.answers))];
  const target = names[0] || '';
  const type = isV6(ip) ? 'AAAA' : 'A';
  const forward = { answers: [], confirmed: false };
  if (target) {
    try {
      const data = await json(`https://dns.google/resolve?name=${target}&type=${type}`, { timeout: 5000 });
      const answers = (data.Answer || []).filter((answer) => answer.type === (type === 'AAAA' ? 28 : 1)).map((answer) => answer.data);
      forward.answers = answers;
      forward.confirmed = answers.some((answer) => normalizeIp(answer) === normalizeIp(ip));
    } catch (error) {
      forward.error = error.message;
    }
  }

  return { name, resolvers, names, target, forward };
}

export async function fetchBlacklists(ip) {
  if (isV6(ip)) return { supported: false, zones: [], listed: [] };
  const reversed = ip.split('.').reverse().join('.');
  const started = performance.now();
  const zones = await inBatches(DNSBL_ZONES, DNSBL_BATCH, async (zone) => {
    try {
      const data = await json(`https://dns.google/resolve?name=${reversed}.${zone.host}&type=A`, { timeout: 4000, attempts: 2 });
      const codes = (data.Answer || []).map((answer) => answer.data).filter((value) => value.startsWith('127.'));
      return { ...zone, listed: codes.length > 0, codes };
    } catch (error) {
      return { ...zone, listed: false, codes: [], error: error.message };
    }
  });
  return {
    supported: true,
    ms: elapsed(started),
    zones,
    listed: zones.filter((zone) => zone.listed).map((zone) => zone.label),
    failed: zones.filter((zone) => zone.error).length,
  };
}

export async function resolveDomain(domain) {
  const query = async (type) => {
    try {
      const data = await json(`https://dns.google/resolve?name=${domain}&type=${type}`);
      return (data.Answer || []).filter((answer) => answer.type === (type === 'A' ? 1 : 28)).map((answer) => answer.data);
    } catch (_) {
      return [];
    }
  };
  const [v4, v6] = await Promise.all([query('A'), query('AAAA')]);
  return { domain, v4, v6, ip: v4[0] || v6[0] || '' };
}