const get = async (path) => {
  const response = await fetch(path, { headers: { accept: 'application/json' }, cache: 'no-store' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
};

export const fetchSelfIp = async () => (await get('/api/ip')).ip;

export const fetchSources = (ip) => get(`/api/geo?ip=${encodeURIComponent(ip)}`);
export const fetchRegistryData = (ip) => get(`/api/registry?ip=${encodeURIComponent(ip)}`);
export const fetchRoutingData = (ip) => get(`/api/routing?ip=${encodeURIComponent(ip)}`);
export const fetchDnsData = (ip) => get(`/api/dns?ip=${encodeURIComponent(ip)}`);
export const fetchThreatData = (ip) => get(`/api/threat?ip=${encodeURIComponent(ip)}`);
export const fetchAsnProfile = (asn) => get(`/api/asn?asn=${encodeURIComponent(asn)}`);
export const resolveDomain = (domain) => get(`/api/resolve?domain=${encodeURIComponent(domain)}`);
export const fetchRisk = (ip) => get(`/api/risk?ip=${encodeURIComponent(ip)}`);

export const createProbe = (ip) => get(`/api/ping?ip=${encodeURIComponent(ip)}`);
export const readProbe = (id) => get(`/api/ping?id=${encodeURIComponent(id)}`);