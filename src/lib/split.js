import { isValidIp } from '../../shared/format.js';

export const SITE_TARGETS = [
  { id: 'baidu', label: '百度 baidu.com', region: 'cn', host: 'www.baidu.com', ping: 'https://www.baidu.com/favicon.ico' },
  { id: 'qq', label: '腾讯 qq.com', region: 'cn', host: 'qq.com', ping: 'https://qq.com/favicon.ico' },
  { id: 'weixin', label: '微信 weixin.qq.com', region: 'cn', host: 'weixin.qq.com', ping: 'https://res.wx.qq.com/favicon.ico' },
  { id: 'taobao', label: '淘宝 taobao.com', region: 'cn', host: 'www.taobao.com', ping: 'https://www.taobao.com/favicon.ico' },
  { id: 'jd', label: '京东 jd.com', region: 'cn', host: 'www.jd.com', ping: 'https://www.jd.com/favicon.ico' },
  { id: 'tmall', label: '天猫 tmall.com', region: 'cn', host: 'www.tmall.com', ping: 'https://www.tmall.com/favicon.ico' },
  { id: 'bilibili', label: '哔哩哔哩 bilibili.com', region: 'cn', host: 'www.bilibili.com', ping: 'https://www.bilibili.com/favicon.ico' },
  { id: 'weibo', label: '微博 weibo.com', region: 'cn', host: 'weibo.com', ping: 'https://weibo.com/favicon.ico' },
  { id: 'zhihu', label: '知乎 zhihu.com', region: 'cn', host: 'www.zhihu.com', ping: 'https://www.zhihu.com/favicon.ico' },
  { id: 'douyin', label: '抖音 douyin.com', region: 'cn', host: 'www.douyin.com', ping: 'https://www.douyin.com/favicon.ico' },
  { id: 'xiaohongshu', label: '小红书 xiaohongshu.com', region: 'cn', host: 'www.xiaohongshu.com', ping: 'https://www.xiaohongshu.com/favicon.ico' },
  { id: 'netease', label: '网易 163.com', region: 'cn', host: 'www.163.com', ping: 'https://www.163.com/favicon.ico' },
  { id: 'toutiao', label: '今日头条 toutiao.com', region: 'cn', host: 'www.toutiao.com', ping: 'https://www.toutiao.com/favicon.ico' },
  { id: 'meituan', label: '美团 meituan.com', region: 'cn', host: 'www.meituan.com', ping: 'https://www.meituan.com/favicon.ico' },
  { id: 'iqiyi', label: '爱奇艺 iqiyi.com', region: 'cn', host: 'www.iqiyi.com', ping: 'https://www.iqiyi.com/favicon.ico' },
  { id: 'ctrip', label: '携程 ctrip.com', region: 'cn', host: 'www.ctrip.com', ping: 'https://www.ctrip.com/favicon.ico' },
  { id: 'pinduoduo', label: '拼多多 pinduoduo.com', region: 'cn', host: 'www.pinduoduo.com', ping: 'https://www.pinduoduo.com/favicon.ico' },
  { id: 'deepseek', label: 'DeepSeek deepseek.com', region: 'cn', host: 'www.deepseek.com', ping: 'https://www.deepseek.com/favicon.ico' },
  { id: 'doubao', label: '豆包 doubao.com', region: 'cn', host: 'www.doubao.com', ping: 'https://www.doubao.com/favicon.ico' },
  { id: 'rail12306', label: '12306 12306.cn', region: 'cn', host: 'www.12306.cn', ping: 'https://www.12306.cn/favicon.ico' },
  { id: 'google', label: 'Google google.com', region: 'intl', host: 'www.google.com', ping: 'https://www.google.com/favicon.ico' },
  { id: 'youtube', label: 'YouTube youtube.com', region: 'intl', host: 'www.youtube.com', ping: 'https://www.youtube.com/favicon.ico' },
  { id: 'facebook', label: 'Facebook facebook.com', region: 'intl', host: 'www.facebook.com', ping: 'https://www.facebook.com/favicon.ico' },
  { id: 'instagram', label: 'Instagram instagram.com', region: 'intl', host: 'www.instagram.com', ping: 'https://www.instagram.com/favicon.ico' },
  { id: 'x', label: 'X x.com', region: 'intl', host: 'x.com', ping: 'https://x.com/favicon.ico' },
  { id: 'whatsapp', label: 'WhatsApp whatsapp.com', region: 'intl', host: 'www.whatsapp.com', ping: 'https://www.whatsapp.com/favicon.ico' },
  { id: 'wikipedia', label: 'Wikipedia wikipedia.org', region: 'intl', host: 'www.wikipedia.org', ping: 'https://www.wikipedia.org/favicon.ico' },
  { id: 'reddit', label: 'Reddit reddit.com', region: 'intl', host: 'www.reddit.com', ping: 'https://www.reddit.com/favicon.ico' },
  { id: 'amazon', label: 'Amazon amazon.com', region: 'intl', host: 'www.amazon.com', ping: 'https://www.amazon.com/favicon.ico' },
  { id: 'netflix', label: 'Netflix netflix.com', region: 'intl', host: 'www.netflix.com', ping: 'https://www.netflix.com/favicon.ico' },
  { id: 'tiktok', label: 'TikTok tiktok.com', region: 'intl', host: 'www.tiktok.com', ping: 'https://www.tiktok.com/favicon.ico' },
  { id: 'linkedin', label: 'LinkedIn linkedin.com', region: 'intl', host: 'www.linkedin.com', ping: 'https://www.linkedin.com/favicon.ico' },
  { id: 'microsoft', label: 'Microsoft microsoft.com', region: 'intl', host: 'www.microsoft.com', ping: 'https://www.microsoft.com/favicon.ico' },
  { id: 'apple', label: 'Apple apple.com', region: 'intl', host: 'www.apple.com', ping: 'https://www.apple.com/favicon.ico' },
  { id: 'bing', label: 'Bing bing.com', region: 'intl', host: 'www.bing.com', ping: 'https://www.bing.com/favicon.ico' },
  { id: 'github', label: 'GitHub github.com', region: 'intl', host: 'github.com', ping: 'https://github.com/favicon.ico' },
  { id: 'stackoverflow', label: 'Stack Overflow stackoverflow.com', region: 'intl', host: 'stackoverflow.com', ping: 'https://stackoverflow.com/favicon.ico' },
  { id: 'cloudflare', label: 'Cloudflare cloudflare.com', region: 'intl', host: 'www.cloudflare.com', ping: 'https://www.cloudflare.com/favicon.ico', trace: true },
  { id: 'discord', label: 'Discord discord.com', region: 'intl', host: 'discord.com', ping: 'https://discord.com/favicon.ico' },
  { id: 'spotify', label: 'Spotify spotify.com', region: 'intl', host: 'www.spotify.com', ping: 'https://www.spotify.com/favicon.ico' },
  { id: 'telegram', label: 'Telegram telegram.org', region: 'intl', host: 'telegram.org', ping: 'https://telegram.org/favicon.ico' },
  { id: 'chatgpt', label: 'ChatGPT chatgpt.com', region: 'intl', host: 'chatgpt.com', ping: 'https://chatgpt.com/favicon.ico' },
  { id: 'claude', label: 'Claude claude.ai', region: 'intl', host: 'claude.ai', ping: 'https://claude.ai/favicon.ico' },
  { id: 'gemini', label: 'Gemini gemini.google.com', region: 'intl', host: 'gemini.google.com', ping: 'https://gemini.google.com/favicon.ico' },
];

const PASSES = 2;
const CONCURRENCY = 6;
const TIMEOUT = 4000;

const parseTrace = (body) => (body.match(/(?:^|\s)ip=([^\s]+)/) || [])[1] || '';

const median = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
};

async function timedOnce(url, noCors) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  const started = performance.now();
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
      ...(noCors && typeof window !== 'undefined' ? { mode: 'no-cors' } : {}),
    });
    return { ok: true, ms: Math.round(performance.now() - started), response };
  } catch (_) {
    return { ok: false, ms: Math.round(performance.now() - started) };
  } finally {
    clearTimeout(timer);
  }
}
async function baselineIp() {
  for (const [url, kind] of [['https://ipinfo.io/json', 'json'], ['https://www.cloudflare.com/cdn-cgi/trace', 'trace']]) {
    const result = await timedOnce(url, false);
    if (!result.ok) continue;
    const text = await result.response.text().catch(() => '');
    const ip = kind === 'trace' ? parseTrace(text) : (() => { try { return JSON.parse(text).ip || ''; } catch (_) { return ''; } })();
    if (isValidIp(ip)) return ip;
  }
  return '';
}

async function probeSite(site, baseline) {
  const url = site.trace ? `https://${site.host}/cdn-cgi/trace` : site.ping;
  const samples = [];
  let ip = '';
  for (let pass = 0; pass < PASSES; pass += 1) {
    const bust = `${url}${url.includes('?') ? '&' : '?'}cb=${Date.now()}-${pass}-${Math.random().toString(36).slice(2, 8)}`;
    const result = await timedOnce(bust, !site.trace);
    if (!result.ok) {
      if (pass === 0) return { ...site, ok: false, ms: null, ip: '' };
      break;
    }
    samples.push(result.ms);
    if (site.trace && !ip) {
      ip = parseTrace(await result.response.text().catch(() => ''));
    }
  }
  return { ...site, ok: samples.length > 0, ms: samples.length ? median(samples) : null, ip: isValidIp(ip) ? ip : baseline };
}

async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;
  const run = async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}
const CACHE_TTL = 5 * 60 * 1000;
let cache = { at: 0, data: null };
let pending = null;

export function getCachedSplit() {
  return cache.data && Date.now() - cache.at < CACHE_TTL ? cache.data : null;
}

export async function runSplit(force = false) {
  if (!force) {
    const cached = getCachedSplit();
    if (cached) return cached;
    if (pending) return pending;
  }
  const job = (async () => {
    const baseline = await baselineIp();
    const sites = await pool(SITE_TARGETS, CONCURRENCY, (site) => probeSite(site, baseline));
    const ok = sites.filter((site) => site.ok).length;
    const data = { sites, baseline, ok, total: sites.length };
    cache = { at: Date.now(), data };
    return data;
  })();
  pending = job;
  try {
    return await job;
  } finally {
    if (pending === job) pending = null;
  }
}
