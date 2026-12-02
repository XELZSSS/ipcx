import { regionName } from '../../shared/format.js';
import { assess } from '../../shared/evidence.js';
import { gradeOf, scoreOf, toneOf } from '../../shared/score.js';

const UNSCORED = ['dns', 'fcrdns', 'egress', 'webrtc'];

export function buildIdentity({ ip, domain, sources, registry, routing, locale }) {
  const working = (sources || []).filter((source) => !source.error);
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

export function buildSignals({ ip, sources, registry, routing, tor, dns, dnsCross, lists, sfs, webrtc, egress, network, t }) {
  const { findings } = assess({ ip, sources, registry, routing, tor, dns, dnsCross, lists, sfs, network });
  const local = [
    {
      id: 'egress',
      delta: 0,
      verdict: !egress || egress.verdict === 'invalid' ? 'pending' : egress.verdict === 'split' ? 'diff' : 'same',
    },
    {
      id: 'webrtc',
      delta: 0,
      verdict: !webrtc || webrtc.unsupported ? 'pending' : webrtc.leak ? 'yes' : 'no',
    },
  ];

  return [...findings, ...local].map((finding) => ({
    id: finding.id,
    title: t(`signal.${finding.id}.title`),
    verdict: t(finding.verdict.includes('.') ? finding.verdict : `signal.${finding.verdict}`),
    tone: finding.delta !== 0 ? toneOf(finding.delta) : UNSCORED.includes(finding.id) || finding.verdict === 'pending' || finding.verdict === 'unknown' ? 'muted' : 'ok',
    local: UNSCORED.includes(finding.id),
    delta: finding.delta,
    reason: finding.reason,
    value: finding.verdict,
  }));
}

export function scoreSignals(signals) {
  const counted = signals.filter((signal) => !signal.local);
  const score = scoreOf(counted);
  const applied = counted.filter((signal) => signal.delta !== 0);
  const penalties = applied
    .filter((signal) => signal.delta < 0)
    .map((signal) => ({ id: signal.id, title: signal.title, verdict: signal.verdict, tone: signal.tone, deduction: -signal.delta }));
  const credits = applied
    .filter((signal) => signal.delta > 0)
    .map((signal) => ({ id: signal.id, title: signal.title, verdict: signal.verdict, credit: signal.delta }));
  const kind = signals.find((signal) => signal.id === 'kind')?.value?.replace(/^kind\./, '') || 'unknown';
  return { score, grade: gradeOf(score), penalties, credits, kind };
}
