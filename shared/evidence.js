import { isReserved, uniqueValues } from './format.js';
import { classifyKind } from './kind.js';
import { DELTA, KIND_PENALTY } from './score.js';

export function assess({ ip, sources, registry, routing, tor, dns, dnsCross, lists, sfs, network }) {
  const working = (sources || []).filter((source) => !source.error);
  const countries = uniqueValues(working.map((source) => String(source.countryCode || '').toUpperCase()));
  const asns = uniqueValues(working.map((source) => source.asn));
  const kind = classifyKind({ registry, sources, network, tor });
  const rpki = routing && !routing.error ? routing.rpki?.status || 'unknown' : '';
  const asndrop = routing && !routing.error ? routing.asndrop : null;
  const entries = lists?.entries || [];
  const hitLists = entries.filter((entry) => entry.hit);
  const failedLists = entries.some((entry) => entry.error);
  const ptrs = dnsCross?.names || [];
  const hasPtr = ptrs.length > 0;
  const forward = dnsCross?.forward || null;
  const reserved = isReserved(ip) || working.some((source) => source.reserved);

  const findings = [
    { id: 'kind', delta: -KIND_PENALTY[kind.kind], verdict: `kind.${kind.kind}`, reason: kind.reason },
    { id: 'reserved', delta: reserved ? DELTA.reserved : 0, verdict: reserved ? 'yes' : 'no' },
    {
      id: 'tor',
      delta: !tor || tor.error ? 0 : tor.state === 'exit' ? DELTA.torExit : 0,
      verdict: !tor || tor.error ? 'pending' : tor.state === 'exit' ? 'yes' : 'no',
    },
    {
      id: 'rpki',
      delta: !rpki ? 0 : rpki === 'valid' ? 0 : rpki === 'invalid' ? DELTA.rpkiInvalid : DELTA.rpkiUnknown,
      verdict: !rpki ? 'pending' : rpki === 'valid' ? 'valid' : rpki === 'invalid' ? 'invalid' : 'unknown',
    },
    {
      id: 'asndrop',
      delta: !routing || routing.error ? 0 : asndrop ? DELTA.asndropHit : 0,
      verdict: !routing || routing.error ? 'pending' : asndrop ? 'yes' : 'no',
    },
    {
      id: 'lists',
      delta: !lists || !hitLists.length ? 0 : DELTA.listHit,
      verdict: !lists ? 'pending' : hitLists.length ? 'yes' : failedLists ? 'unknown' : 'no',
    },
    {
      id: 'sfs',
      delta: !sfs || sfs.error ? 0 : sfs.appears ? DELTA.forumSpam : 0,
      verdict: !sfs || sfs.error ? 'pending' : sfs.appears ? 'yes' : 'no',
    },
    {
      id: 'dns',
      delta: 0,
      verdict: !dns || dns.error ? 'pending' : hasPtr ? 'yes' : 'no',
    },
    {
      id: 'fcrdns',
      delta: 0,
      verdict: !hasPtr ? 'pending' : !forward || forward.error ? 'unknown' : forward.confirmed ? 'same' : 'diff',
    },
    {
      id: 'country',
      delta: working.length < 2 || countries.length === 1 ? 0 : DELTA.sourceDisagree,
      verdict: working.length < 2 ? 'pending' : countries.length === 1 ? 'same' : 'diff',
    },
    {
      id: 'asn',
      delta: asns.length === 0 || working.length < 2 || asns.length === 1 ? 0 : DELTA.sourceDisagree,
      verdict: asns.length === 0 || working.length < 2 ? 'pending' : asns.length === 1 ? 'same' : 'diff',
    },
    {
      id: 'registry',
      delta: !registry || registry.error || registry.handle ? 0 : DELTA.registryMissing,
      verdict: !registry || registry.error ? 'pending' : registry.handle ? 'valid' : 'unknown',
    },
    { id: 'network', delta: 0, verdict: network && !network.error ? `signal.type.${network.type}` : 'pending' },
  ];

  return { kind, findings, hitLists, reserved };
}
