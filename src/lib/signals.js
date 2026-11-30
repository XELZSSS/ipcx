import { HOSTING_PATTERN } from '../../shared/config.js';
import { isReserved, regionName, uniqueValues } from '../../shared/format.js';

const RPKI = { valid: 'signal.rpki.valid', invalid: 'signal.rpki.invalid', unknown: 'signal.rpki.unknown' };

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
    holder: routing && !routing.error ? routing.asns.map((entry) => entry.holder).join(' / ') : '',
    coords: pick('coords'),
    timezone: pick('timezone'),
    hostname: pick('hostname'),
    anycast: working.some((source) => source.anycast),
    rir: registry && !registry.error ? registry.rir : '',
    networkName: registry && !registry.error ? registry.name : '',
    range: registry && !registry.error ? registry.range : '',
    prefix: routing && !routing.error ? routing.prefix : '',
  };
}

export function buildSignals({ ip, identity, sources, registry, routing, tor, dns, dnsCross, blacklists, sfs, webrtc, egress, ipquery, ffraud, t }) {
  const working = sources.filter((source) => !source.error);
  const exits = uniqueValues(working.map((source) => source.ip));
  const countries = uniqueValues(working.map((source) => source.countryCode && source.countryCode.toUpperCase()));
  const cities = uniqueValues(working.map((source) => source.city));
  const asns = uniqueValues(working.map((source) => source.asn));
  const organization = [identity.org, identity.holder, identity.networkName].filter(Boolean).join(' · ');
  const hosting = HOSTING_PATTERN.test(organization);
  const blacklistsTotal = blacklists?.supported ? blacklists.zones.length : 0;
  const blacklistsFailed = blacklists?.supported ? blacklists.failed || 0 : 0;
  const reserved = isReserved(ip) || working.some((source) => source.reserved);
  const rpki = routing && !routing.error ? routing.rpki : null;
  const listed = blacklists?.supported ? blacklists.listed : [];
  const ptrs = dnsCross?.names || [];
  const flags = (list) => list.filter(Boolean).map((key) => t(`flag.${key}`)).join(' · ') || t('common.none');

  return [
    {
      id: 'tor',
      title: t('signal.tor.title'),
      verdict: !tor || tor.error ? t('signal.pending') : tor.state === 'exit' ? t('signal.tor.exit') : tor.state === 'relay' ? t('signal.tor.relay') : t('signal.tor.none'),
      tone: !tor || tor.error ? 'muted' : tor.state === 'exit' ? 'danger' : tor.state === 'relay' ? 'warn' : 'ok',
      detail: !tor
        ? t('signal.tor.empty')
        : tor.error
          ? t('signal.tor.failed', { detail: tor.error })
          : tor.state === 'none'
            ? t('signal.tor.notRunning')
            : t('signal.tor.node', { nickname: tor.nickname, as: tor.as, asName: tor.asName || '' }) +
              (tor.count > 1 ? t('signal.tor.multi', { count: tor.count }) : ''),
      source: t('signal.source.tor'),
    },
    {
      id: 'hosting',
      title: t('signal.hosting.title'),
      verdict: hosting ? t('signal.hosting.yes') : t('signal.hosting.no'),
      tone: hosting ? 'warn' : 'ok',
      detail: organization ? t('signal.hosting.org', { value: organization }) : t('signal.hosting.noOrg'),
      source: t('signal.source.hosting'),
    },
    {
      id: 'reserved',
      title: t('signal.reserved.title'),
      verdict: reserved ? t('signal.reserved.yes') : t('signal.reserved.no'),
      tone: reserved ? 'danger' : 'ok',
      detail: reserved
        ? t('signal.reserved.detail')
        : t('signal.reserved.routed', { prefix: identity.prefix || '--', holder: identity.holder || identity.org || '--' }),
      source: t('signal.source.reserved'),
    },
    {
      id: 'rpki',
      title: t('signal.rpki.title'),
      verdict: rpki?.error ? t('signal.pending') : RPKI[rpki?.status] ? t(RPKI[rpki?.status]) : t('signal.pending'),
      tone: rpki?.error || !rpki ? 'muted' : rpki.status === 'valid' ? 'ok' : rpki.status === 'invalid' ? 'danger' : 'warn',
      detail: !rpki
        ? t('signal.rpki.none')
        : rpki.error
          ? t('signal.rpki.failed', { detail: rpki.error })
          : rpki.roas?.length
            ? t('signal.rpki.roa', { roas: rpki.roas.slice(0, 2).join(' · '), validator: rpki.validator })
            : t('signal.rpki.noRoa'),
      source: t('signal.source.rpki'),
    },
    {
      id: 'exit',
      title: t('signal.exit.title'),
      verdict: exits.length <= 1 ? t('signal.exit.same') : t('signal.exit.diff'),
      tone: exits.length <= 1 ? 'ok' : 'warn',
      detail:
        exits.length <= 1
          ? t('signal.exit.sameDetail', { count: working.length, ip: exits[0] || '--' })
          : t('signal.exit.diffDetail', { count: exits.length, ips: exits.join(' / ') }),
      source: t('signal.source.exit'),
    },
    {
      id: 'country',
      title: t('signal.country.title'),
      verdict: countries.length <= 1 ? t('signal.country.same') : t('signal.country.diff'),
      tone: countries.length <= 1 ? 'ok' : 'warn',
      detail:
        countries.length <= 1
          ? t('signal.country.sameDetail', { code: countries[0] || '--' }) + (cities.length ? t('signal.country.cities', { cities: cities.join(' / ') }) : '')
          : t('signal.country.diffDetail', { codes: countries.join(' / ') }),
      source: t('signal.source.country'),
    },
    {
      id: 'asn',
      title: t('signal.asn.title'),
      verdict: asns.length <= 1 ? t('signal.asn.same') : t('signal.asn.diff'),
      tone: asns.length <= 1 ? 'ok' : 'warn',
      detail: asns.length
        ? t('signal.asn.detail', { asns: asns.join(' / ') }) + (identity.holder ? t('signal.asn.holder', { holder: identity.holder }) : '')
        : t('signal.asn.none'),
      source: t('signal.source.asn'),
    },
    {
      id: 'dns',
      title: t('signal.dns.title'),
      verdict: !dns || dns.error ? t('signal.pending') : dns.answers.length ? t('signal.dns.found') : t('signal.dns.none'),
      tone: !dns || dns.error ? 'muted' : dns.answers.length ? 'ok' : 'warn',
      detail: !dns
        ? t('signal.dns.empty')
        : dns.error
          ? t('signal.dns.failedDetail', { detail: dns.error })
          : dns.answers.length
            ? t('signal.dns.detail', { answers: dns.answers.join(' / '), ms: dns.ms })
            : t('signal.dns.noRecord', { name: dns.name }),
      source: t('signal.source.dns'),
    },
    {
      id: 'fcrdns',
      title: t('signal.fcrdns.title'),
      verdict: dnsCross
        ? ptrs.length
          ? dnsCross.forward.confirmed
            ? t('signal.fcrdns.confirmed')
            : t('signal.fcrdns.unmatched')
          : t('signal.fcrdns.none')
        : t('signal.pending'),
      tone: !dnsCross ? 'muted' : !ptrs.length ? 'muted' : dnsCross.forward.confirmed ? 'ok' : 'warn',
      detail: !dnsCross
        ? t('signal.fcrdns.empty')
        : !ptrs.length
          ? t('signal.fcrdns.noPtr')
          : dnsCross.forward.confirmed
            ? t('signal.fcrdns.ok', { host: dnsCross.target, ip })
            : t('signal.fcrdns.bad', { host: dnsCross.target, answers: dnsCross.forward.answers.join(' / ') || '--' }),
      source: t('signal.source.fcrdns'),
    },
    {
      id: 'blacklist',
      title: t('signal.blacklist.title'),
      verdict: !blacklists
        ? t('signal.pending')
        : !blacklists.supported
          ? t('signal.blacklist.v6')
          : listed.length
            ? t('signal.blacklist.listed', { count: listed.length })
            : blacklistsFailed === blacklistsTotal
              ? t('signal.blacklist.failed')
              : blacklistsFailed
                ? t('signal.blacklist.partial', { count: blacklistsFailed })
                : t('signal.blacklist.clean'),
      tone: !blacklists || !blacklists.supported
        ? 'muted'
        : listed.length
          ? 'danger'
          : blacklistsFailed === blacklistsTotal
            ? 'muted'
            : blacklistsFailed
              ? 'warn'
              : 'ok',
      detail: !blacklists
        ? t('signal.blacklist.empty')
        : !blacklists.supported
          ? t('signal.blacklist.v6Detail')
          : listed.length
            ? t('signal.blacklist.listedDetail', { zones: listed.join(' / ') })
            : blacklistsFailed
              ? t('signal.blacklist.partialDetail', { ok: blacklistsTotal - blacklistsFailed, failed: blacklistsFailed })
              : t('signal.blacklist.cleanDetail', { count: blacklistsTotal }),
      source: t('signal.source.blacklist'),
    },
    {
      id: 'sfs',
      title: t('signal.sfs.title'),
      verdict: !sfs || sfs.error ? t('signal.pending') : sfs.appears ? t('signal.sfs.hit', { count: sfs.frequency }) : t('signal.sfs.none'),
      tone: !sfs || sfs.error ? 'muted' : sfs.appears ? 'danger' : 'ok',
      detail: !sfs
        ? t('signal.sfs.empty')
        : sfs.error
          ? t('signal.sfs.failed', { detail: sfs.error })
          : sfs.appears
            ? t('signal.sfs.hitDetail', { lastSeen: sfs.lastSeen }) +
              (sfs.confidence != null ? t('signal.sfs.confidence', { value: Math.round(sfs.confidence * 100) }) : '') +
              (sfs.delegated ? t('signal.sfs.delegated', { value: sfs.delegated }) : '')
            : t('signal.sfs.noneDetail'),
      source: t('signal.source.sfs'),
    },
    {
      id: 'webrtc',
      title: t('signal.webrtc.title'),
      verdict: !webrtc
        ? t('signal.pending')
        : webrtc.unsupported
          ? t('signal.webrtc.unsupported')
          : webrtc.leak
            ? t('signal.webrtc.leak')
            : t('signal.webrtc.clean'),
      tone: !webrtc || webrtc.unsupported ? 'muted' : webrtc.leak ? 'danger' : 'ok',
      detail: !webrtc
        ? t('signal.webrtc.empty')
        : webrtc.unsupported
          ? t('signal.webrtc.unsupportedDetail')
          : webrtc.leak
            ? t('signal.webrtc.leakDetail')
            : t('signal.webrtc.cleanDetail', { count: webrtc.entries.length }),
      source: t('signal.source.webrtc'),
    },
    {
      id: 'egress',
      title: t('signal.egress.title'),
      verdict: !egress
        ? t('signal.pending')
        : egress.verdict === 'split'
          ? t('signal.egress.split', { count: egress.ips.length })
          : egress.verdict === 'single'
            ? t('signal.egress.same')
            : t('signal.egress.unknown'),
      tone: !egress || egress.verdict === 'invalid' ? 'muted' : egress.verdict === 'split' ? 'warn' : 'ok',
      detail: !egress
        ? t('signal.egress.empty')
        : egress.verdict === 'split'
          ? t('signal.egress.splitDetail', {
              baseline: egress.baseline,
              rows: egress.diverted.map((row) => `${row.labelKey ? t(row.labelKey) : row.label} ${row.ip}`).join('、'),
            })
          : egress.verdict === 'single'
            ? t('signal.egress.sameDetail', { count: egress.observed, baseline: egress.baseline })
            : t('signal.egress.unknownDetail'),
      source: t('signal.source.egress'),
    },
    {
      id: 'ipquery',
      title: t('signal.ipquery.title'),
      verdict: !ipquery || ipquery.error ? t('signal.pending') : t('signal.ipquery.score', { score: ipquery.score ?? '--' }),
      tone: !ipquery || ipquery.error ? 'muted' : ipquery.score >= 86 ? 'danger' : ipquery.score >= 31 ? 'warn' : 'ok',
      detail: !ipquery
        ? t('signal.ipquery.empty')
        : ipquery.error
          ? t('signal.ipquery.failed', { detail: ipquery.error })
          : t('signal.ipquery.flags', {
              flags: flags([
                ipquery.vpn && 'vpn',
                ipquery.proxy && 'proxy',
                ipquery.tor && 'tor',
                ipquery.datacenter && 'datacenter',
                ipquery.mobile && 'mobile',
              ]),
            }),
      source: t('signal.source.ipquery'),
    },
    {
      id: 'ffraud',
      title: t('signal.ffraud.title'),
      verdict: !ffraud || ffraud.error
        ? t('signal.pending')
        : t('signal.ffraud.score', { score: ffraud.score ?? '--', band: ffraud.band ? t(`band.${ffraud.band}`) : '--' }),
      tone: !ffraud || ffraud.error ? 'muted' : ffraud.score >= 86 ? 'danger' : ffraud.score >= 31 ? 'warn' : 'ok',
      detail: !ffraud
        ? t('signal.ffraud.empty')
        : ffraud.error
          ? t('signal.ffraud.failed', { detail: ffraud.error })
          : t('signal.ffraud.flags', {
              flags: flags([
                ffraud.vpn && 'vpn',
                ffraud.proxy && 'proxy',
                ffraud.tor && 'tor',
                ffraud.relay && 'relay',
                ffraud.hosting && 'datacenter',
                ffraud.residentialProxy && 'residential',
                ffraud.abuser && 'abuser',
              ]),
            }) +
            (ffraud.vpnProvider ? t('signal.ffraud.provider', { value: ffraud.vpnProvider }) : '') +
            (ffraud.tags.length ? t('signal.ffraud.tags', { tags: ffraud.tags.slice(0, 3).join(' / ') }) : ''),
      source: t('signal.source.ffraud'),
    },
    {
      id: 'registry',
      title: t('signal.registry.title'),
      verdict: !registry || registry.error ? t('signal.pending') : registry.handle ? t('signal.registry.verified') : t('signal.registry.none'),
      tone: !registry || registry.error ? 'muted' : 'ok',
      detail: !registry
        ? t('signal.registry.empty')
        : registry.error
          ? t('signal.registry.failed', { detail: registry.error })
          : t('signal.registry.detail', {
              name: registry.name || '--',
              range: registry.range || '--',
              rir: identity.rir || t('signal.registry.unknownRir'),
            }),
      source: t('signal.source.registry'),
    },
  ];
}

export function summarize(signals) {
  return {
    total: signals.filter((signal) => signal.tone !== 'muted').length,
    danger: signals.filter((signal) => signal.tone === 'danger').length,
    warn: signals.filter((signal) => signal.tone === 'warn').length,
    ok: signals.filter((signal) => signal.tone === 'ok').length,
    muted: signals.filter((signal) => signal.tone === 'muted').length,
  };
}

const DEDUCTION = { danger: 16, warn: 7, ok: 0, muted: 0 };

export function scoreSignals(signals) {
  const penalties = signals
    .filter((signal) => DEDUCTION[signal.tone] > 0)
    .map((signal) => ({ id: signal.id, title: signal.title, verdict: signal.verdict, tone: signal.tone, deduction: DEDUCTION[signal.tone] }));
  const score = Math.max(0, 100 - penalties.reduce((total, item) => total + item.deduction, 0));
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 55 ? 'C' : score >= 35 ? 'D' : 'F';
  return { score, grade, penalties };
}