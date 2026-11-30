import { EGRESS_PROBES } from '../../shared/config.js';
import { isLan, isValidIp } from '../../shared/format.js';

const ICE_ADDRESS = /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9]{1,4}(:[a-f0-9]{1,4}){2,7}|[a-f0-9-]+\.local)/gi;

export async function probeWebRtc(selfIp) {
  if (typeof window.RTCPeerConnection !== 'function') return { entries: [], leak: false, unsupported: true };

  const peers = new Map();
  let connection;

  try {
    connection = new window.RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
    connection.createDataChannel('lens');
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 3500);
      connection.onicecandidate = (event) => {
        if (!event.candidate) {
          clearTimeout(timeout);
          resolve();
          return;
        }
        (event.candidate.candidate.match(ICE_ADDRESS) || []).forEach((address) => {
          if (address === '0.0.0.0') return;
          peers.set(address, address.endsWith('.local') ? 'mdns' : isLan(address) ? 'lan' : 'public');
        });
      };
      connection
        .createOffer()
        .then((offer) => connection.setLocalDescription(offer))
        .catch(() => {
          clearTimeout(timeout);
          resolve();
        });
    });
  } catch (_) {
    return { entries: [], leak: false, unsupported: true };
  } finally {
    connection?.close();
  }

  const entries = [...peers].map(([ip, kind]) => ({ ip, kind }));
  const leak = Boolean(selfIp) && entries.some((entry) => entry.kind === 'public' && entry.ip !== selfIp);
  return { entries, leak, unsupported: false };
}

const readIp = (probe, body) => {
  if (probe.format === 'trace') return body.match(/^ip=([0-9a-fA-F:.]+)$/m)?.[1] || '';
  const data = JSON.parse(body);
  return String(probe.field.split('.').reduce((value, key) => (value == null ? value : value[key]), data) ?? '');
};

const twice = async (job) => {
  try {
    return await job();
  } catch (_) {
    return job();
  }
};

async function once(probe) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(probe.url, { cache: 'no-store', credentials: 'omit', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ip = readIp(probe, await response.text());
    if (!isValidIp(ip)) throw new Error('unparsable echo');
    return ip;
  } finally {
    clearTimeout(timer);
  }
}

async function echo(probe) {
  const started = performance.now();
  try {
    return { ...probe, ip: await twice(() => once(probe)), ms: Math.round(performance.now() - started) };
  } catch (error) {
    return { ...probe, ms: Math.round(performance.now() - started), error: error.message };
  }
}

async function selfEcho() {
  const started = performance.now();
  try {
    const response = await fetch('/api/ip', { cache: 'no-store' });
    const data = await response.json();
    if (!data.ip) throw new Error('no egress IP from /api/ip');
    return { id: 'self', labelKey: 'egress.self', note: 'Pages Functions · CF-Connecting-IP', regionKey: 'egress.region.self', ip: data.ip, ms: Math.round(performance.now() - started) };
  } catch (error) {
    return { id: 'self', labelKey: 'egress.self', note: 'Pages Functions', regionKey: 'egress.region.self', ms: Math.round(performance.now() - started), error: error.message };
  }
}

export async function probeEgress(selfIp) {
  const [self, probes] = await Promise.all([selfEcho(), Promise.all(EGRESS_PROBES.map(echo))]);

  const rows = [self, ...probes];
  const observed = rows.filter((row) => row.ip);
  const ips = [...new Set(observed.map((row) => row.ip))];
  const baseline = self.ip || observed[0]?.ip || selfIp || '';
  const diverted = observed.filter((row) => row.ip !== baseline);
  const verdict = !observed.length ? 'invalid' : ips.length > 1 ? 'split' : 'single';

  return { self, probes, rows, ips, baseline, diverted, observed: observed.length, verdict };
}

export async function fetchDnsExit() {
  try {
    const data = await twice(async () => {
      const response = await fetch('https://edns.ip-api.com/json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    });
    return { ip: data.dns?.ip || '', geo: data.dns?.geo || '' };
  } catch (error) {
    return { ip: '', geo: '', error: error.message };
  }
}

async function sample(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  const started = performance.now();
  try {
    await fetch(`${url}?_=${Date.now()}${Math.random().toString(36).slice(2, 6)}`, {
      mode: 'no-cors',
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
  return Math.max(1, Math.round(performance.now() - started));
}

export async function measureLatency(url) {
  const first = await sample(url);
  if (first <= 250) return first;
  return Math.min(first, await sample(url));
}