const JSON_HEADERS = { accept: 'application/json' };
const TEXT_HEADERS = { accept: 'text/plain' };
const RETRY_STATUS = [408, 425, 500, 502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 527];
const RETRY_WINDOW = 9000;

const cfCache = (ttl) => ({ cacheEverything: true, cacheTtlByStatus: { '200-299': ttl, '400-599': -1 } });

async function once(url, { timeout, headers, method, body, cacheTtl, read }) {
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
      error.status = response.status;
      error.retryable = RETRY_STATUS.includes(response.status);
      throw error;
    }
    return await read(response);
  } catch (error) {
    error.retryable ??= error.name === 'AbortError' || error instanceof TypeError;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function run(url, options, read) {
  const started = performance.now();
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await once(url, { ...options, read, cacheTtl: attempt === 1 ? options.cacheTtl : 0 });
    } catch (error) {
      if (!error.retryable || attempt >= options.attempts || performance.now() - started > RETRY_WINDOW) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 200 + Math.random() * 250));
    }
  }
}

export const json = (url, options = {}) =>
  run(url, { timeout: 6000, headers: JSON_HEADERS, cacheTtl: 60, attempts: 3, ...options }, (response) => response.json());

export const text = (url, options = {}) =>
  run(url, { timeout: 9000, headers: TEXT_HEADERS, cacheTtl: 1800, attempts: 2, ...options }, (response) => response.text());

export const elapsed = (started) => Math.round(performance.now() - started);