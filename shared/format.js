const V4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const V6 =
  /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(([0-9a-fA-F]{1,4}:){1,7}:)|(([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4})|(([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2})|(([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3})|(([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4})|(([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5})|([0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6}))|(:((:[0-9a-fA-F]{1,4}){1,7}|:)))$/;
const DOMAIN = /^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/i;
const LAN = /^(10\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/;
const RESERVED4 = /^(0\.|10\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|22[4-9]\.|2[3-5]\d\.)/;

export function isV4(value) {
  return V4.test(value);
}

export function isV6(value) {
  return V6.test(value);
}

export function isValidIp(value) {
  return V4.test(value) || V6.test(value);
}

const ASN = /^as\d{1,10}$/i;
export function isAsn(value) {
  return ASN.test(value);
}

export function isDomain(value) {
  return DOMAIN.test(value) && !V4.test(value);
}

export function groups(ip) {
  const [head, tail = ''] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const filler = ip.includes('::') ? new Array(Math.max(0, 8 - left.length - right.length)).fill('0') : [];
  return [...left, ...filler, ...right];
}

export function reverseName(ip) {
  if (!V6.test(ip)) return `${ip.split('.').reverse().join('.')}.in-addr.arpa`;
  return `${groups(ip).map((group) => group.padStart(4, '0')).join('').split('').reverse().join('.')}.ip6.arpa`;
}

export function normalizeIp(ip) {
  if (!V6.test(ip)) return ip;
  return groups(ip)
    .map((group) => group.padStart(4, '0').toLowerCase())
    .join(':');
}

export function isReserved(ip) {
  if (V6.test(ip)) return /^(::1?|f[cd]|fe[89ab]|ff|100::|2001:db8)/i.test(ip);
  return RESERVED4.test(ip);
}

export function isLan(ip) {
  if (V6.test(ip)) return /^(fe80|f[cd])/i.test(ip);
  return LAN.test(ip);
}

export function stripAsn(value) {
  return String(value || '').replace(/^AS\S+\s*/i, '');
}

export function uniqueValues(list) {
  return [...new Set(list.filter(Boolean))];
}

export function flagOf(code) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return '·';
  return String.fromCodePoint(...[...code.toUpperCase()].map((char) => 127397 + char.charCodeAt(0)));
}

let LOCALE = 'zh';

export function setFormatLocale(locale) {
  LOCALE = locale === 'en' ? 'en' : 'zh';
}

const localeTag = () => (LOCALE === 'en' ? 'en-US' : 'zh-CN');

export function regionName(code, locale) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return '';
  const tag = locale ? (locale === 'en' ? 'en-US' : 'zh-CN') : localeTag();
  return new Intl.DisplayNames([tag], { type: 'region' }).of(code.toUpperCase()) || '';
}

export function formatTime(timezone, date = new Date()) {
  if (!timezone) return '--';
  try {
    return new Intl.DateTimeFormat(localeTag(), {
      timeZone: timezone,
      hourCycle: 'h23',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  } catch (_) {
    return '--';
  }
}

export function formatOffset(timezone) {
  if (!timezone) return '';
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'longOffset' })
      .formatToParts(new Date())
      .find((part) => part.type === 'timeZoneName').value;
  } catch (_) {
    return '';
  }
}

export function formatStamp(value) {
  if (!value) return '';
  return String(value)
    .replace('T', ' ')
    .replace(/(\.\d+)?(Z|[+-]\d{2}:\d{2})$/, (_, __, zone) => (zone === 'Z' ? ' UTC' : ` ${zone}`));
}

export function formatDay(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

export function latencyTone(ms) {
  if (ms < 200) return 'ok';
  if (ms <= 600) return 'warn';
  return 'danger';
}

export function mapTiles(coords, zoom = 7, count = 5) {
  const [latRaw, lonRaw] = String(coords || '').split(',');
  const lat = Number(latRaw);
  const lon = Number(lonRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const size = 2 ** zoom;
  const worldX = ((lon + 180) / 360) * size;
  const rad = (lat * Math.PI) / 180;
  const worldY = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * size;
  const startX = Math.floor(worldX) - Math.floor(count / 2);
  const row = Math.min(size - 1, Math.max(0, Math.floor(worldY)));
  return {
    tiles: Array.from(
      { length: count },
      (_, index) => `https://tile.openstreetmap.org/${zoom}/${(((startX + index) % size) + size) % size}/${row}.png`,
    ),
    left: `${((worldX - startX) / count) * 100}%`,
    top: `${(worldY - row) * 100}%`,
  };
}