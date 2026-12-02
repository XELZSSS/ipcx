import { DNS_RESOLVERS, LIST_SOURCES } from '../../shared/config.js';
import { elapsed, json, text } from './upstream.js';
import { ipv4Long, ipv6Big, isV6, normalizeIp, reverseName } from '../../shared/format.js';

const ask = (resolver, name, type, options = {}) =>
  json(`${resolver.endpoint}?name=${name}&type=${type}`, { headers: { accept: resolver.accept }, ...options });

const askAny = async (name, type, options, prefer = []) => {
  const list = [...DNS_RESOLVERS].sort((left, right) => Number(prefer.includes(right.id)) - Number(prefer.includes(left.id)));
  let failure;
  for (const resolver of list) {
    try {
      return await ask(resolver, name, type, options);
    } catch (error) {
      failure ??= error;
    }
  }
  throw failure;
};

const recordsOf = (answers, type) =>
  (answers || []).filter((answer) => answer.type === type).map((answer) => answer.data.replace(/\.$/, ''));

const fetchDnsCross = async (ip) => {
  const name = reverseName(ip);
  const resolvers = await Promise.all(
    DNS_RESOLVERS.map(async (resolver) => {
      const started = performance.now();
      try {
        const data = await ask(resolver, name, 'PTR', { timeout: 5000, attempts: 1 });
        return { id: resolver.id, label: resolver.label, ms: elapsed(started), status: data.Status, answers: recordsOf(data.Answer, 12) };
      } catch (error) {
        return { id: resolver.id, label: resolver.label, ms: elapsed(started), answers: [], error: error.message };
      }
    }),
  );
  const names = [...new Set(resolvers.flatMap((resolver) => resolver.answers))];
  const target = names[0] || '';
  let forward = { confirmed: false, answers: [] };
  if (target) {
    try {
      const prefer = resolvers.filter((resolver) => !resolver.error).map((resolver) => resolver.id);
      const data = await askAny(target, isV6(ip) ? 'AAAA' : 'A', { timeout: 5000, attempts: 1 }, prefer);
      const answers = recordsOf(data.Answer, isV6(ip) ? 28 : 1);
      forward = { confirmed: answers.some((answer) => normalizeIp(answer) === normalizeIp(ip)), answers };
    } catch (error) {
      forward = { confirmed: false, answers: [], error: error.message };
    }
  }
  return { name, resolvers, names, target, forward };
};

export async function fetchDns(ip) {
  const dnsCross = await fetchDnsCross(ip);
  const working = dnsCross.resolvers.find((resolver) => !resolver.error);
  return {
    dns: working
      ? { ms: working.ms, name: dnsCross.name, answers: working.answers, status: working.status, resolver: working.label }
      : { name: dnsCross.name, error: dnsCross.resolvers[0].error },
    dnsCross,
  };
}

const rangeCache = new Map();

const v4Ranges = (body) => {
  const ranges = [];
  for (const line of body.split('\n')) {
    if (!line || line[0] === '#' || line[0] === ';') continue;
    const [rawPrefix, rawCode] = line.split(';');
    const cidr = rawPrefix.trim();
    if (!cidr || cidr.includes(':')) continue;
    const [prefix, rawBits = '32'] = cidr.split('/');
    const bits = Number(rawBits);
    if (!Number.isInteger(bits)) continue;
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    const start = (ipv4Long(prefix) & mask) >>> 0;
    ranges.push({ start, end: start + 2 ** (32 - bits) - 1, code: rawCode ? `${cidr} ${rawCode.trim()}` : cidr });
  }
  return ranges.sort((left, right) => left.start - right.start);
};

const v6Ranges = (body) => {
  const ranges = [];
  for (const line of body.split('\n')) {
    if (!line || line[0] === '#' || line[0] === ';') continue;
    const [rawPrefix, rawCode] = line.split(';');
    const cidr = rawPrefix.trim();
    if (!cidr.includes(':')) continue;
    const [prefix, rawBits = '128'] = cidr.split('/');
    const bits = Number(rawBits);
    if (!Number.isInteger(bits)) continue;
    const start = ipv6Big(prefix);
    ranges.push({ start, end: start + (1n << BigInt(128 - bits)) - 1n, code: rawCode ? `${cidr} ${rawCode.trim()}` : cidr });
  }
  return ranges.sort((left, right) => (left.start < right.start ? -1 : left.start > right.start ? 1 : 0));
};

const rangesOf = (source, body) => {
  const cached = rangeCache.get(source.id);
  if (cached && cached.body === body) return cached.ranges;
  const ranges = source.family === 6 ? v6Ranges(body) : v4Ranges(body);
  rangeCache.set(source.id, { body, ranges });
  return ranges;
};

const v4Hit = (target, ranges) => {
  let low = 0;
  let high = ranges.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (ranges[mid].start > target) high = mid - 1;
    else if (ranges[mid].end < target) low = mid + 1;
    else return ranges[mid].code;
  }
  return '';
};

const hitOf = (ip, ranges) => {
  if (!ranges.length) return '';
  if (isV6(ip)) {
    const target = ipv6Big(ip);
    let low = 0;
    let high = ranges.length - 1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (ranges[mid].start > target) high = mid - 1;
      else if (ranges[mid].end < target) low = mid + 1;
      else return ranges[mid].code;
    }
    return '';
  }
  return v4Hit(ipv4Long(ip), ranges);
};

export async function fetchLists(ip) {
  const started = performance.now();
  const family = isV6(ip) ? 6 : 4;
  const entries = await Promise.all(
    LIST_SOURCES.filter((source) => source.family === family).map(async (source) => {
      try {
        const body = await text(source.url, { cacheTtl: source.cacheTtl });
        const hit = hitOf(ip, rangesOf(source, body));
        return { id: source.id, label: source.label, hit: Boolean(hit), code: hit };
      } catch (error) {
        return { id: source.id, label: source.label, hit: false, code: '', error: error.message };
      }
    }),
  );
  return {
    ms: elapsed(started),
    entries,
    hits: entries.filter((entry) => entry.hit).map((entry) => entry.label),
  };
}

export async function resolveDomain(domain) {
  const lookup = async (type) => {
    try {
      const data = await askAny(domain, type);
      return recordsOf(data.Answer, type === 'A' ? 1 : 28);
    } catch (_) {
      return [];
    }
  };
  const [v4, v6] = await Promise.all([lookup('A'), lookup('AAAA')]);
  return { domain, v4, v6, ip: v4[0] || v6[0] || '' };
}
