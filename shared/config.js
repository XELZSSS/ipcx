export const HOSTING_PATTERN =
  /(cloud|hosting|datacenter|data center|colo|vps|virtual|server|digitalocean|linode|akamai|amazon|aws|google|microsoft|azure|oracle|ovh|hetzner|contabo|vultr|scaleway|leaseweb|alibaba|aliyun|tencent|huawei|ucloud|m247|datacamp|psychz|choopa|quadranet|hivelocity|equinix|rackspace|bytedance|byted)/i;

export const SIGNAL_WEIGHT = { danger: 16, warn: 7 };

export const EGRESS_PROBES = [
  {
    id: 'ipinfo',
    label: 'ipinfo.io',
    url: 'https://ipinfo.io/json',
    format: 'json',
    field: 'ip',
  },
  {
    id: 'ifconfig',
    label: 'ifconfig.me',
    url: 'https://ifconfig.me/all.json',
    format: 'json',
    field: 'ip_addr',
  },
];

export const DNS_RESOLVERS = [
  { id: 'cloudflare', label: 'Cloudflare', endpoint: 'https://cloudflare-dns.com/dns-query', accept: 'application/dns-json' },
  { id: 'alidns', label: 'AliDNS', endpoint: 'https://dns.alidns.com/resolve', accept: 'application/json' },
  { id: 'google', label: 'Google', endpoint: 'https://dns.google/resolve', accept: 'application/json' },
];

export const LIST_SOURCES = [
  { id: 'drop', label: 'Spamhaus DROP', url: 'https://www.spamhaus.org/drop/drop.txt', cacheTtl: 3600 },
  { id: 'firehol', label: 'FireHOL L1', url: 'https://raw.githubusercontent.com/firehol/blocklist-ipsets/master/firehol_level1.netset', cacheTtl: 3600 },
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
