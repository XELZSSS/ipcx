import { DNS_RESOLVERS, DNSBL_ZONES } from '../../shared/config.js';
import { isV6, normalizeIp, reverseName } from '../../shared/format.js';
import { elapsed, json } from './upstream.js';

const DNSBL_BATCH = 3;

const ask = (endpoint, accept, name, type, options = {}) =>
  json(`${endpoint}?name=${name}&type=${type}`, { ...options, headers: { accept } }).then((data) => ({
    status: data.Status,
    answers: data.Answer || [],
  }));

async function askAny(name, type, options) {
  let failure;
  for (const resolver of DNS_RESOLVERS) {
    try {
      return await ask(resolver.endpoint, resolver.accept, name, type, options);
    } catch (error) {
      failure ??= error;
    }
  }
  throw failure;
}

const recordsOf = (answers, type) =>
  answers.filter((answer) => answer.type === type).map((answer) => String(answer.data).replace(/\.$/, ''));

async function inBatches(items, size, run) {
  const output = [];
  for (let index = 0; index < items.length; index += size) {
    output.push(...(await Promise.all(items.slice(index, index + size).map(run))));
  }
  return output;
}

export async function fetchDnsCross(ip) {
  const name = reverseName(ip);
  const resolvers = await Promise.all(
    DNS_RESOLVERS.map(async (resolver) => {
      const started = performance.now();
      try {
        const { status, answers } = await ask(resolver.endpoint, resolver.accept, name, 'PTR', { timeout: 5000 });
        return { id: resolver.id, label: resolver.label, ms: elapsed(started), status, answers: recordsOf(answers, 12) };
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
      const { answers } = await askAny(target, type, { timeout: 5000 });
      forward.answers = recordsOf(answers, type === 'AAAA' ? 28 : 1);
      forward.confirmed = forward.answers.some((answer) => normalizeIp(answer) === normalizeIp(ip));
    } catch (error) {
      forward.error = error.message;
    }
  }

  return { name, resolvers, names, target, forward };
}

export async function fetchDns(ip) {
  const dnsCross = await fetchDnsCross(ip);
  const hit = dnsCross.resolvers.find((resolver) => !resolver.error);
  const dns = hit
    ? { ms: hit.ms, name: dnsCross.name, answers: hit.answers, status: hit.status, resolver: hit.label }
    : { error: dnsCross.resolvers[0].error, name: dnsCross.name };
  return { dns, dnsCross };
}

export async function fetchBlacklists(ip) {
  if (isV6(ip)) return { supported: false, zones: [], listed: [] };
  const reversed = ip.split('.').reverse().join('.');
  const started = performance.now();
  const zones = await inBatches(DNSBL_ZONES, DNSBL_BATCH, async (zone) => {
    try {
      const { answers } = await askAny(`${reversed}.${zone.host}`, 'A', { timeout: 4000, attempts: 2 });
      const codes = answers.map((answer) => answer.data).filter((value) => value.startsWith('127.'));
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
  const lookup = async (type) => {
    try {
      const { answers } = await askAny(domain, type);
      return recordsOf(answers, type === 'A' ? 1 : 28);
    } catch (_) {
      return [];
    }
  };
  const [v4, v6] = await Promise.all([lookup('A'), lookup('AAAA')]);
  return { domain, v4, v6, ip: v4[0] || v6[0] || '' };
}
