import { assess } from '../../shared/evidence.js';
import { gradeOf, scoreOf } from '../../shared/score.js';
import { fetchDns, fetchLists } from './dns.js';
import { lookupPrimary, lookupSources } from './geo.js';
import { fetchNetwork } from './network.js';
import { fetchRegistry } from './registry.js';
import { fetchRouting } from './routing.js';
import { fetchStopForumSpam, fetchTor } from './threat.js';

export async function fetchRisk(ip) {
  const [geo, tor, lists, network, sources, registry, routing, sfs, dns] = await Promise.all([
    lookupPrimary(ip),
    fetchTor(ip),
    fetchLists(ip),
    fetchNetwork(ip),
    lookupSources(ip),
    fetchRegistry(ip),
    fetchRouting(ip),
    fetchStopForumSpam(ip),
    fetchDns(ip),
  ]);

  const { kind, findings, hitLists } = assess({ ip, sources, registry, routing, tor, dns: dns.dns, dnsCross: dns.dnsCross, lists, sfs, network });
  const score = scoreOf(findings);

  const flags = [];
  if (tor.state === 'exit') flags.push('tor');
  hitLists.forEach((entry) => flags.push(entry.id));
  if (kind.kind !== 'native' && kind.kind !== 'unknown') flags.push(kind.kind);

  return {
    ip,
    countryCode: geo.countryCode || '',
    countryName: geo.countryName || '',
    city: geo.city || '',
    asn: geo.asn || '',
    org: geo.org || '',
    network: network.type || '',
    kind: kind.kind,
    grade: gradeOf(score),
    kindReason: kind.reason,
    score,
    flags,
    error: geo.error,
  };
}
