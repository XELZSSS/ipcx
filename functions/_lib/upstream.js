const JSON_HEADERS = { accept: 'application/json' };

export async function json(url, { timeout = 6000, headers = JSON_HEADERS, method = 'GET', body, cacheTtl = 60 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      method,
      body,
      headers,
      signal: controller.signal,
      cf: cacheTtl ? { cacheTtl, cacheEverything: true } : undefined,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export const elapsed = (started) => Math.round(performance.now() - started);

export const stat = (call, resource, extra = '') =>
  `https://stat.ripe.net/data/${call}/data.json?resource=${encodeURIComponent(resource)}${extra}`;