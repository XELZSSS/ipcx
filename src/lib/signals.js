import { HOSTING_PATTERN, SIGNAL_WEIGHT } from '../../shared/config.js';
import { isReserved, regionName, uniqueValues } from '../../shared/format.js';

export function buildIdentity({ ip, domain, sources, registry, routing, locale }) {
  const working = sources.filter((source) => !source.error);
  const pick = (key) => working.map((source) => source[key]).find(Boolean) || '';
  const countryCode = String(pick('countryCode') || '').toUpperCase();

  return {
    ip,
    domain,
    version: ip.includes(':') ? 'IPv6' : 'IPv4',
    countryCode,
    country: regionName(countryCode, locale) || pick('countryName'),
    city: pick('city'),
    region: pick('region'),
    org: pick('org'),
    asn: pick('asn'),
    holder: routing && !routing.error ? routing.holder : '',
    coords: pick('coords'),
    timezone: pick('timezone'),
    hostname: pick('hostname'),
    rir: registry && !registry.error ? registry.rir : '',
    networkName: registry && !registry.error ? registry.name : '',
    range: registry && !registry.error ? registry.range : '',
    prefix: routing && !routing.error ? routing.prefix : '',
  };
}

const OK = 'ok';
const WARN = 'warn';
const BAD = 'danger';
const signal = (id, mood, verdict) => ({ id, title: `signal.${id}.title`, mood, verdict });

export function buildSignals({ ip, identity, sources, registry, routing, tor, dns, dnsCross, lists, sfs, webrtc, egress, t }) {
  const working = sources.filter((source) => !source.error);
  const exits = uniqueValues(working.map((source) => source.ip));
  const countries = uniqueValues(working.map((source) => source.countryCode && source.countryCode.toUpperCase()));
  const asns = uniqueValues(working.map((source) => source.asn));
  const organization = [identity.org, identity.holder, identity.networkName].filter(Boolean).join(' ');
  const hosting = HOSTING_PATTERN.test(organization);
  const reserved = isReserved(ip) || working.some((source) => source.reserved);
  const rpki = routing && !routing.error ? routing.rpki : null;
  const listed = lists?.supported ? (lists.entries || []).filter((entry) => entry.hit) : [];
  const failedLists = lists?.supported ? (lists.entries || []).filter((entry) => entry.error) : [];
  const ptrs = dnsCross?.names || [];
  const asndrop = routing && !routing.error ? routing.asndrop : null;

  const rows = [
    signal('tor', !tor || tor.error ? 'muted' : tor.state === 'exit' ? BAD : OK, !tor || tor.error ? 'pending' : tor.state === 'exit' ? 'hit' : 'clean'),
    signal('hosting', hosting ? WARN : OK, hosting ? 'hit' : 'clean'),
    signal('reserved', reserved ? BAD : OK, reserved ? 'hit' : 'clean'),
    signal(
      'rpki',
      !rpki || rpki.error ? 'muted' : rpki.status === 'valid' ? OK : rpki.status === 'invalid' ? BAD : WARN,
      !rpki || rpki.error ? 'pending' : rpki.status === 'valid' ? 'valid' : rpki.status === 'invalid' ? 'invalid' : 'unknown',
    ),
    signal(
      'asndrop',
      !routing || routing.error ? 'muted' : asndrop ? BAD : OK,
      !routing || routing.error ? 'pending' : asndrop ? 'hit' : 'clean',
    ),
    signal('exit', exits.length <= 1 ? OK : WARN, exits.length <= 1 ? 'same' : 'diff'),
    signal('country', countries.length <= 1 ? OK : WARN, countries.length <= 1 ? 'same' : 'diff'),
    signal('asn', asns.length <= 1 ? OK : WARN, asns.length <= 1 ? 'same' : 'diff'),
    signal(
      'dns',
      !dns || dns.error ? 'muted' : dns.answers?.length ? OK : WARN,
      !dns || dns.error ? 'pending' : dns.answers?.length ? 'hit' : 'clean',
    ),
    signal(
      'fcrdns',
      !dnsCross || !ptrs.length ? 'muted' : dnsCross.forward?.confirmed ? OK : WARN,
      !dnsCross || !ptrs.length ? 'pending' : dnsCross.forward?.confirmed ? 'same' : 'diff',
    ),
    signal(
      'lists',
      !lists || !lists.supported ? 'muted' : listed.length ? BAD : failedLists.length ? WARN : OK,
      !lists || !lists.supported ? 'pending' : listed.length ? 'hit' : failedLists.length ? 'unknown' : 'clean',
    ),
    signal(
      'sfs',
      !sfs || sfs.error ? 'muted' : sfs.appears ? BAD : OK,
      !sfs || sfs.error ? 'pending' : sfs.appears ? 'hit' : 'clean',
    ),
    signal(
      'webrtc',
      !webrtc || webrtc.unsupported ? 'muted' : webrtc.leak ? BAD : OK,
      !webrtc || webrtc.unsupported ? 'pending' : webrtc.leak ? 'hit' : 'clean',
    ),
    signal(
      'egress',
      !egress || egress.verdict === 'invalid' ? 'muted' : egress.verdict === 'split' ? WARN : OK,
      !egress || egress.verdict === 'invalid' ? 'pending' : egress.verdict === 'split' ? 'diff' : 'same',
    ),
    signal(
      'registry',
      !registry || registry.error ? 'muted' : OK,
      !registry || registry.error ? 'pending' : registry.handle ? 'valid' : 'unknown',
    ),
  ];

  return rows.map((row) => ({
    id: row.id,
    title: t(row.title),
    verdict: t(`signal.${row.verdict}`),
    tone: row.mood,
  }));
}

const DEDUCTION = { ...SIGNAL_WEIGHT, ok: 0, muted: 0 };

export function scoreSignals(signals) {
  const penalties = signals
    .filter((signal) => DEDUCTION[signal.tone] > 0)
    .map((signal) => ({ id: signal.id, title: signal.title, verdict: signal.verdict, tone: signal.tone, deduction: DEDUCTION[signal.tone] }));
  const score = Math.max(0, 100 - penalties.reduce((total, item) => total + item.deduction, 0));
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 55 ? 'C' : score >= 35 ? 'D' : 'F';
  return { score, grade, penalties };
}