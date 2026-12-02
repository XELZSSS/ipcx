const KEY = 'ipcx-snapshots';
const MAX = 12;

const read = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (_) {
    return [];
  }
};

const write = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch (error) {
    return error;
  }
};

export function loadSnapshots() {
  return read();
}

export function saveSnapshot(snapshot) {
  write([snapshot, ...read().filter((item) => item.id !== snapshot.id)]);
  return read();
}

export function removeSnapshot(id) {
  write(read().filter((item) => item.id !== id));
  return read();
}

export const DIFF_FIELDS = [
  ['ip', 'ip'],
  ['country', 'country'],
  ['city', 'city'],
  ['org', 'org'],
  ['asn', 'asn'],
  ['rir', 'rir'],
  ['prefix', 'prefix'],
  ['timezone', 'timezone'],
  ['score', 'score'],
  ['rpki', 'rpki'],
  ['network', 'network'],
  ['lists', 'lists'],
  ['asndrop', 'asndrop'],
  ['fcrdns', 'fcrdns'],
  ['tor', 'tor'],
];

export function buildFacts({ identity, score, signals }) {
  const verdict = (id) => signals.find((signal) => signal.id === id)?.verdict || '--';
  return {
    ip: identity.ip,
    country: [identity.country, identity.countryCode].filter(Boolean).join(' '),
    city: identity.city,
    org: identity.org,
    asn: identity.asn,
    rir: identity.rir,
    prefix: identity.prefix,
    timezone: identity.timezone,
    score: `${score.score} ${score.grade}`,
    rpki: verdict('rpki'),
    network: verdict('network'),
    lists: verdict('lists'),
    asndrop: verdict('asndrop'),
    fcrdns: verdict('fcrdns'),
    tor: verdict('tor'),
  };
}

export function diffSnapshots(left, right) {
  return DIFF_FIELDS.map(([key, labelKey]) => ({
    key,
    labelKey,
    left: left?.facts?.[key] || '--',
    right: right?.facts?.[key] || '--',
    changed: (left?.facts?.[key] || '') !== (right?.facts?.[key] || ''),
  }));
}