import { elapsed, json } from './upstream.js';

const PROXYCHECK = 'https://proxycheck.io/v3';
const IPAPI = 'http://ip-api.com/json';

const askProxycheck = async (ip) => {
  const data = await json(`${PROXYCHECK}/${ip}?vpn=1&risk=1&seen=1`, { cacheTtl: 600 });
  if (data.status !== 'ok') throw new Error(data.message || 'lookup_failed');
  const entry = data[ip];
  const detections = entry.detections;
  return {
    vpn: Boolean(detections.vpn),
    proxy: Boolean(detections.proxy),
    tor: Boolean(detections.tor),
    hosting: Boolean(detections.hosting),
    anonymous: Boolean(detections.anonymous),
    compromised: Boolean(detections.compromised),
    risk: detections.risk ?? null,
    confidence: detections.confidence ?? null,
    networkType: entry.network?.type || '',
    operator: entry.operator?.name || '',
  };
};

const askIpApi = async (ip) => {
  const data = await json(`${IPAPI}/${ip}?fields=status,message,proxy,hosting,mobile`, { cacheTtl: 600 });
  if (data.status !== 'success') throw new Error(data.message || 'lookup_failed');
  return { proxy: Boolean(data.proxy), hosting: Boolean(data.hosting), mobile: Boolean(data.mobile) };
};

const classify = ({ tor, vpn, proxy, hosting, mobile }) =>
  tor ? 'tor' : vpn ? 'vpn' : proxy ? 'proxy' : hosting ? 'hosting' : mobile ? 'mobile' : 'residential';

export async function fetchNetwork(ip) {
  const started = performance.now();
  const [edge, plain] = await Promise.allSettled([askProxycheck(ip), askIpApi(ip)]);
  const detailed = edge.status === 'fulfilled' ? edge.value : null;
  const simple = plain.status === 'fulfilled' ? plain.value : null;
  if (!detailed && !simple) return { ms: elapsed(started), error: (edge.reason || plain.reason).message || 'upstream_failed' };

  const flags = {
    tor: Boolean(detailed?.tor),
    vpn: Boolean(detailed?.vpn),
    proxy: detailed ? Boolean(detailed.proxy) : Boolean(simple?.proxy),
    hosting: Boolean(detailed?.hosting || simple?.hosting),
    mobile: Boolean(simple?.mobile),
  };

  return {
    ms: elapsed(started),
    type: classify(flags),
    ...flags,
    anonymous: Boolean(detailed?.anonymous),
    compromised: Boolean(detailed?.compromised),
    risk: detailed?.risk ?? null,
    confidence: detailed?.confidence ?? null,
    networkType: detailed?.networkType || '',
    operator: detailed?.operator || '',
  };
}
