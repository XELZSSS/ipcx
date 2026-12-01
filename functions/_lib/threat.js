import { SFS_URL, TOR_EXIT_URL } from '../../shared/config.js';
import { elapsed, json, text } from './upstream.js';

const torCache = new Map();

export async function fetchTor(ip) {
  const started = performance.now();
  try {
    const list = await text(TOR_EXIT_URL, { cacheTtl: 1800 });
    let entry = torCache.get(TOR_EXIT_URL);
    if (!entry || entry.body !== list) {
      entry = { body: list, ips: new Set(list.split('\n').map((line) => line.trim())) };
      torCache.set(TOR_EXIT_URL, entry);
    }
    return { ms: elapsed(started), state: entry.ips.has(ip) ? 'exit' : 'none', source: 'tor-exit-list' };
  } catch (error) {
    return { ms: elapsed(started), error: error.message };
  }
}

export async function fetchStopForumSpam(ip) {
  const started = performance.now();
  try {
    const data = await json(`${SFS_URL}?ip=${encodeURIComponent(ip)}&json`, { timeout: 8000, cacheTtl: 300 });
    const entry = data.ip || {};
    return {
      ms: elapsed(started),
      appears: Boolean(entry.appears),
      frequency: entry.frequency || 0,
      lastSeen: entry.lastseen || '',
      confidence: entry.confidence ?? null,
      torExit: Boolean(entry.torexit),
    };
  } catch (error) {
    return { ms: elapsed(started), error: error.message };
  }
}