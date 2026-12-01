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
  if (V6.test(ip)) {
    const full = normalizeIp(ip);
    return (
      full === '0000:0000:0000:0000:0000:0000:0000:0000' ||
      full === '0000:0000:0000:0000:0000:0000:0000:0001' ||
      /^f[cd]/.test(full) ||
      /^fe[89ab]/.test(full) ||
      /^ff/.test(full) ||
      full.startsWith('0100:0000:0000:0000') ||
      full.startsWith('2001:0db8')
    );
  }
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

export const ipv4Long = (ip) => ip.split('.').reduce((total, part) => ((total << 8) + Number(part)) >>> 0, 0);
export const ipv6Big = (ip) => BigInt(`0x${groups(ip).map((group) => group.padStart(4, '0')).join('')}`);

export function flagOf(code) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return '·';
  return String.fromCodePoint(...[...code.toUpperCase()].map((char) => 127397 + char.charCodeAt(0)));
}

let LOCALE = 'zh';

export function setFormatLocale(locale) {
  LOCALE = locale === 'en' ? 'en' : 'zh';
}

const localeTag = () => (LOCALE === 'en' ? 'en-US' : 'zh-CN');

const displayNames = new Map();

export function regionName(code, locale) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return '';
  const tag = locale ? (locale === 'en' ? 'en-US' : 'zh-CN') : localeTag();
  let names = displayNames.get(tag);
  if (!names) {
    names = new Intl.DisplayNames([tag], { type: 'region' });
    displayNames.set(tag, names);
  }
  return names.of(code.toUpperCase()) || '';
}

const timeFormats = new Map();

export function formatTime(timezone, date = new Date()) {
  if (!timezone) return '--';
  const key = `${localeTag()}|${timezone}`;
  try {
    let format = timeFormats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(localeTag(), {
        timeZone: timezone,
        hourCycle: 'h23',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      timeFormats.set(key, format);
    }
    return format.format(date);
  } catch (_) {
    return '--';
  }
}

const offsetFormats = new Map();

export function formatOffset(timezone) {
  if (!timezone) return '';
  try {
    let format = offsetFormats.get(timezone);
    if (!format) {
      format = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'longOffset' });
      offsetFormats.set(timezone, format);
    }
    return format.formatToParts(new Date()).find((part) => part.type === 'timeZoneName').value;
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
