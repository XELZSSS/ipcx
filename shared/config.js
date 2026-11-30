export const HOSTING_PATTERN =
  /(cloud|hosting|datacenter|data center|colo|vps|virtual|server|digitalocean|linode|akamai|amazon|aws|google|microsoft|azure|oracle|ovh|hetzner|contabo|vultr|scaleway|leaseweb|alibaba|aliyun|tencent|huawei|ucloud|m247|datacamp|psychz|choopa|quadranet|hivelocity|equinix|rackspace|bytedance|byted)/i;

export const SOURCE_ROWS = [
  { layer: 'interface', name: 'pagesFunctions', endpoint: '/api/geo · /api/registry · /api/routing · /api/dns · /api/threat · /api/ping' },
  { layer: 'registry', name: 'rdap', endpoint: 'rdap.arin.net · rdap.db.ripe.net · rdap.apnic.net · rdap.lacnic.net · rdap.afrinic.net' },
  { layer: 'registry', name: 'ripeRir', endpoint: 'stat.ripe.net/data/rir' },
  { layer: 'routing', name: 'prefixOverview', endpoint: 'stat.ripe.net/data/prefix-overview' },
  { layer: 'routing', name: 'rpki', endpoint: 'stat.ripe.net/data/rpki-validation' },
  { layer: 'routing', name: 'routingHistory', endpoint: 'stat.ripe.net/data/routing-history' },
  { layer: 'routing', name: 'neighbours', endpoint: 'stat.ripe.net/data/asn-neighbours' },
  { layer: 'registry', name: 'abuse', endpoint: 'stat.ripe.net/data/abuse-contact-finder' },
  { layer: 'geo', name: 'ipinfo', endpoint: 'ipinfo.io/{ip}/json' },
  { layer: 'geo', name: 'ipapi', endpoint: 'api.ipapi.is/?q={ip}' },
  { layer: 'geo', name: 'iplocation', endpoint: 'api.iplocation.net/?ip={ip}' },
  { layer: 'geo', name: 'ip2location', endpoint: 'api.ip2location.io/?ip={ip}' },
  { layer: 'threat', name: 'tor', endpoint: 'onionoo.torproject.org/details' },
  { layer: 'threat', name: 'ipquery', endpoint: 'api.ipquery.io/{ip}' },
  { layer: 'threat', name: 'ffraud', endpoint: 'api.ffraud.com/public/ip/{ip}' },
  { layer: 'threat', name: 'sfs', endpoint: 'api.stopforumspam.com/api?ip={ip}' },
  { layer: 'threat', name: 'dnsbl', endpoint: '{reversed-ip}.{zone} · DoH' },
  { layer: 'dns', name: 'doh', endpoint: 'dns.google · cloudflare-dns.com · dns.alidns.com' },
  { layer: 'dns', name: 'forward', endpoint: 'dns.google/resolve' },
  { layer: 'probe', name: 'globalping', endpoint: 'api.globalping.io/v1/measurements' },
  { layer: 'local', name: 'webrtc', endpoint: 'stun.cloudflare.com:3478' },
  { layer: 'local', name: 'latency', endpoint: '21 favicon endpoints · 5 groups' },
  { layer: 'local', name: 'egressCheck', endpoint: '/api/ip + Cloudflare trace · ipinfo.io · ifconfig.me · ipip.net' },
  { layer: 'privacy', name: 'dnsExit', endpoint: 'edns.ip-api.com/json' },
];

export const LATENCY_GROUPS = [
  {
    id: 'global',
    labelKey: 'latency.groups.global',
    targets: [
      { id: 'google', label: 'Google', url: 'https://www.google.com/favicon.ico', host: 'google.com' },
      { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/favicon.ico', host: 'youtube.com' },
      { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/favicon.ico', host: 'facebook.com' },
      { id: 'cloudflare', label: 'Cloudflare', url: 'https://www.cloudflare.com/favicon.ico', host: 'cloudflare.com' },
    ],
  },
  {
    id: 'platform',
    labelKey: 'latency.groups.platform',
    targets: [
      { id: 'apple', label: 'Apple', url: 'https://www.apple.com/favicon.ico', host: 'apple.com' },
      { id: 'microsoft', label: 'Microsoft', url: 'https://www.microsoft.com/favicon.ico', host: 'microsoft.com' },
      { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/favicon.ico', host: 'instagram.com' },
      { id: 'x', label: 'X', url: 'https://x.com/favicon.ico', host: 'x.com' },
    ],
  },
  {
    id: 'ai',
    labelKey: 'latency.groups.ai',
    targets: [
      { id: 'chatgpt', label: 'ChatGPT', url: 'https://cdn.oaistatic.com/assets/favicon-l4nq08hd.svg', host: 'chatgpt.com' },
      { id: 'claude', label: 'Claude', url: 'https://claude.ai/favicon.ico', host: 'claude.ai' },
      {
        id: 'gemini',
        label: 'Gemini',
        url: 'https://www.gstatic.com/lamda/images/favicon_v1_150160cddff7f294ce30.svg',
        host: 'gemini.google.com',
      },
      { id: 'deepseek', label: 'DeepSeek', url: 'https://chat.deepseek.com/', host: 'chat.deepseek.com' },
      { id: 'qianwen', label: 'Qwen', brandKey: 'brand.qianwen', url: 'https://www.qianwen.com/', host: 'qianwen.com' },
    ],
  },
  {
    id: 'cn-web',
    labelKey: 'latency.groups.cnWeb',
    targets: [
      { id: 'weixin', label: 'WeChat', brandKey: 'brand.wechat', url: 'https://open.weixin.qq.com/favicon.ico', host: 'open.weixin.qq.com' },
      { id: 'taobao', label: 'Taobao', brandKey: 'brand.taobao', url: 'https://www.taobao.com/favicon.ico', host: 'taobao.com' },
      { id: 'alipay', label: 'Alipay', brandKey: 'brand.alipay', url: 'https://www.alipay.com/favicon.ico', host: 'alipay.com' },
      { id: 'baidu', label: 'Baidu', brandKey: 'brand.baidu', url: 'https://www.baidu.com/favicon.ico', host: 'baidu.com' },
    ],
  },
  {
    id: 'cn-app',
    labelKey: 'latency.groups.cnApp',
    targets: [
      { id: 'douyin', label: 'Douyin', brandKey: 'brand.douyin', url: 'https://www.douyin.com/favicon.ico', host: 'douyin.com' },
      { id: 'amap', label: 'Amap', brandKey: 'brand.amap', url: 'https://www.amap.com/favicon.ico', host: 'amap.com' },
      { id: 'pinduoduo', label: 'Pinduoduo', brandKey: 'brand.pinduoduo', url: 'https://www.pinduoduo.com/favicon.ico', host: 'pinduoduo.com' },
      { id: 'meituan', label: 'Meituan', brandKey: 'brand.meituan', url: 'https://www.meituan.com/favicon.ico', host: 'meituan.com' },
    ],
  },
];

export const LATENCY_TARGETS = LATENCY_GROUPS.flatMap((group) => group.targets);

export const EGRESS_PROBES = [
  {
    id: 'cloudflare',
    label: 'Cloudflare',
    noteKey: 'egress.notes.cloudflare',
    url: 'https://one.one.one.one/cdn-cgi/trace',
    format: 'trace',
    regionKey: 'egress.region.overseas',
  },
  {
    id: 'ipinfo',
    label: 'ipinfo.io',
    noteKey: 'egress.notes.ipinfo',
    url: 'https://ipinfo.io/json',
    format: 'json',
    field: 'ip',
    regionKey: 'egress.region.overseas',
  },
  {
    id: 'ifconfig',
    label: 'ifconfig.me',
    noteKey: 'egress.notes.ifconfig',
    url: 'https://ifconfig.me/all.json',
    format: 'json',
    field: 'ip_addr',
    regionKey: 'egress.region.overseas',
  },
  {
    id: 'ipip',
    label: 'ipip.net',
    noteKey: 'egress.notes.ipip',
    url: 'https://myip.ipip.net/json',
    format: 'json',
    field: 'data.ip',
    regionKey: 'egress.region.domestic',
  },
];

export const DNS_RESOLVERS = [
  { id: 'cloudflare', label: 'Cloudflare', endpoint: 'https://cloudflare-dns.com/dns-query', accept: 'application/dns-json' },
  { id: 'alidns', label: 'AliDNS', endpoint: 'https://dns.alidns.com/resolve', accept: 'application/json' },
  { id: 'google', label: 'Google', endpoint: 'https://dns.google/resolve', accept: 'application/json' },
];

export const DNSBL_ZONES = [
  { id: 'spamcop', label: 'SpamCop', host: 'bl.spamcop.net' },
  { id: 's5h', label: 'S5H', host: 'all.s5h.net' },
  { id: 'uceprotect', label: 'UCEPROTECT L1', host: 'dnsbl-1.uceprotect.net' },
  { id: 'blocklistde', label: 'Blocklist.de', host: 'bl.blocklist.de' },
  { id: 'psbl', label: 'PSBL', host: 'psbl.surriel.com' },
  { id: 'gbudb', label: 'GBUDB', host: 'truncate.gbudb.net' },
  { id: 'spamsources', label: 'SpamSources', host: 'spamsources.fabel.dk' },
  { id: 'dronebl', label: 'DroneBL', host: 'dnsbl.dronebl.org' },
  { id: 'justspam', label: 'JustSpam', host: 'dnsbl.justspam.org' },
  { id: 'mailspike', label: 'Mailspike', host: 'bl.mailspike.net' },
  { id: 'interserver', label: 'InterServer', host: 'rbl.interserver.net' },
  { id: 'nordspam', label: 'NordSpam', host: 'bl.nordspam.com' },
];

export const GLOBALPING_COUNTRIES = ['US', 'DE', 'GB', 'JP', 'SG', 'BR', 'AU', 'IN'];