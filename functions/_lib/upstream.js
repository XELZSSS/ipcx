const JSON_HEADERS = { accept: 'application/json' };
const RETRY_STATUS = [408, 425, 429, 500, 502, 503, 504, 520, 521, 522, 523, 524];
const RETRY_WINDOW = 9000;

const cfCache = (ttl) => ({ cacheEverything: true, cacheTtlByStatus: { '200-299': ttl, '400-599': -1 } });

async function once(url, { timeout, headers, method, body, cacheTtl }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      method,
      body,
      headers,
      signal: controller.signal,
      cf: cacheTtl ? cfCache(cacheTtl) : undefined,
    });
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.retryable = RETRY_STATUS.includes(response.status);
      throw error;
    }
    return await response.json();
  } catch (error) {
    error.retryable ??= error.name === 'AbortError' || error instanceof TypeError;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function json(
  url,
  { timeout = 6000, headers = JSON_HEADERS, method = 'GET', body, cacheTtl = 60, attempts = 3 } = {},
) {
  const started = performance.now();
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await once(url, { timeout, headers, method, body, cacheTtl: attempt === 1 ? cacheTtl : 0 });
    } catch (error) {
      if (!error.retryable || attempt >= attempts || performance.now() - started > RETRY_WINDOW) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 200 + Math.random() * 250));
    }
  }
}

export const elapsed = (started) => Math.round(performance.now() - started);

export const stat = (call, resource, extra = '') =>
  `https://stat.ripe.net/data/${call}/data.json?resource=${encodeURIComponent(resource)}${extra}`;