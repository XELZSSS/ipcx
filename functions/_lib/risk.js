import { HOSTING_PATTERN, SIGNAL_WEIGHT } from '../../shared/config.js';
import { lookupPrimary } from './geo.js';
import { fetchLists } from './dns.js';
import { fetchTor } from './threat.js';

const PENALTY = { tor: SIGNAL_WEIGHT.danger, lists: SIGNAL_WEIGHT.danger, hosting: SIGNAL_WEIGHT.warn };

export async function fetchRisk(ip) {
  const [geo, tor, lists] = await Promise.all([lookupPrimary(ip), fetchTor(ip), fetchLists(ip)]);
  const hitLists = lists.entries?.filter((entry) => entry.hit) ?? [];
  const hosting = HOSTING_PATTERN.test(geo.org || '');
  const flags = [];
  if (tor.state === 'exit') flags.push('tor');
  hitLists.forEach((entry) => flags.push(entry.id));
  if (hosting) flags.push('hosting');
  const penalty = (tor.state === 'exit' ? PENALTY.tor : 0) + (hitLists.length ? PENALTY.lists : 0) + (hosting ? PENALTY.hosting : 0);
  return {
    ip,
    countryCode: geo.countryCode || '',
    countryName: geo.countryName || '',
    city: geo.city || '',
    asn: geo.asn || '',
    org: geo.org || '',
    score: Math.max(0, 100 - penalty),
    flags,
    error: geo.error,
  };
}