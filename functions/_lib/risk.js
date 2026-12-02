import { SIGNAL_WEIGHT } from '../../shared/config.js';
import { lookupPrimary } from './geo.js';
import { fetchLists } from './dns.js';
import { fetchTor } from './threat.js';
import { fetchNetwork } from './network.js';

const PENALTY = { tor: SIGNAL_WEIGHT.danger, lists: SIGNAL_WEIGHT.danger, hosting: SIGNAL_WEIGHT.warn, vpn: SIGNAL_WEIGHT.warn, proxy: SIGNAL_WEIGHT.warn };

const NETWORK_FLAGS = { vpn: 'vpn', proxy: 'proxy', tor: 'tor', hosting: 'hosting', mobile: 'mobile' };

export async function fetchRisk(ip) {
  const [geo, tor, lists, network] = await Promise.all([lookupPrimary(ip), fetchTor(ip), fetchLists(ip), fetchNetwork(ip)]);
  const hitLists = lists.entries.filter((entry) => entry.hit);
  const hosting = Boolean(network.hosting);
  const flags = [];
  if (tor.state === 'exit') flags.push('tor');
  hitLists.forEach((entry) => flags.push(entry.id));
  if (network.type && NETWORK_FLAGS[network.type] && network.type !== 'tor') flags.push(network.type);
  if (hosting && !flags.includes('hosting')) flags.push('hosting');
  const penalty =
    (tor.state === 'exit' ? PENALTY.tor : 0) +
    (hitLists.length ? PENALTY.lists : 0) +
    (hosting ? PENALTY.hosting : 0) +
    (network.type === 'vpn' ? PENALTY.vpn : 0) +
    (network.type === 'proxy' ? PENALTY.proxy : 0);
  return {
    ip,
    countryCode: geo.countryCode || '',
    countryName: geo.countryName || '',
    city: geo.city || '',
    asn: geo.asn || '',
    org: geo.org || '',
    network: network.type || '',
    score: Math.max(0, 100 - penalty),
    flags,
    error: geo.error,
  };
}
