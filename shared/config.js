export const EGRESS_PROBES = [
  {
    id: 'ipinfo',
    label: 'ipinfo.io',
    url: 'https://ipinfo.io/json',
    format: 'json',
    field: 'ip',
  },
  {
    id: 'ipify',
    label: 'ipify.org',
    url: 'https://api64.ipify.org?format=json',
    format: 'json',
    field: 'ip',
  },
  {
    id: 'icanhazip',
    label: 'icanhazip.com',
    url: 'https://icanhazip.com',
    format: 'text',
  },
];

export const DNS_RESOLVERS = [
  { id: 'cloudflare', label: 'Cloudflare', endpoint: 'https://cloudflare-dns.com/dns-query', accept: 'application/dns-json' },
  { id: 'alidns', label: 'AliDNS', endpoint: 'https://dns.alidns.com/resolve', accept: 'application/json' },
  { id: 'google', label: 'Google', endpoint: 'https://dns.google/resolve', accept: 'application/json' },
];

export const LIST_SOURCES = [
  { id: 'drop', label: 'Spamhaus DROP', url: 'https://www.spamhaus.org/drop/drop.txt', family: 4, cacheTtl: 3600 },
  { id: 'dropv6', label: 'Spamhaus DROPv6', url: 'https://www.spamhaus.org/drop/dropv6.txt', family: 6, cacheTtl: 3600 },
  { id: 'firehol', label: 'FireHOL L1', url: 'https://raw.githubusercontent.com/firehol/blocklist-ipsets/master/firehol_level1.netset', family: 4, cacheTtl: 3600 },
];

export const ASNDROP_URL = 'https://www.spamhaus.org/drop/asndrop.json';
export const TOR_EXIT_URL = 'https://raw.githubusercontent.com/SecOps-Institute/Tor-IP-Addresses/master/tor-exit-nodes.lst';
export const BGPKIT_URL = 'https://api.bgpkit.com/v4';
export const RDAP_BOOTSTRAP = {
  v4: 'https://data.iana.org/rdap/ipv4.json',
  v6: 'https://data.iana.org/rdap/ipv6.json',
};
export const RDAP_FALLBACK = 'https://rdap.org/';
export const SFS_URL = 'https://api.stopforumspam.com/api';
export const GLOBALPING_URL = 'https://api.globalping.io/v1/measurements';
export const GLOBALPING_COUNTRIES = ['US', 'DE', 'GB', 'JP', 'SG', 'BR', 'AU', 'IN'];
