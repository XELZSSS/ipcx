import { groups, isV4 } from '../../shared/format.js';

const toLong = (ip) => ip.split('.').reduce((total, part) => ((total << 8) + Number(part)) >>> 0, 0);
const toV4 = (value) => [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.');
const toBig = (ip) => BigInt(`0x${groups(ip).map((group) => group.padStart(4, '0')).join('')}`);
const trim = (group) => group.replace(/^0+(?=.)/, '');
const toV6 = (value) => {
  const hex = value.toString(16).padStart(32, '0').match(/.{4}/g);
  let best = { at: -1, len: 1 };
  hex.forEach((group, index) => {
    if (group !== '0000') return;
    let len = 0;
    while (hex[index + len] === '0000') len += 1;
    if (len > best.len) best = { at: index, len };
  });
  if (best.at === -1) return hex.map(trim).join(':');
  return `${hex.slice(0, best.at).map(trim).join(':')}::${hex.slice(best.at + best.len).map(trim).join(':')}`;
};

function analyzeV4(address, bits) {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  const network = (toLong(address) & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  return {
    version: 'IPv4',
    cidr: `${toV4(network)}/${bits}`,
    network: toV4(network),
    mask: toV4(mask),
    first: toV4(bits >= 31 ? network : (network + 1) >>> 0),
    last: toV4(bits >= 31 ? broadcast : (broadcast - 1) >>> 0),
    broadcast: toV4(broadcast),
    hosts: Math.max(0, 2 ** (32 - bits) - (bits >= 31 ? 0 : 2)),
    size: 2 ** (32 - bits),
    hex: `0x${network.toString(16).padStart(8, '0')}`,
  };
}

function analyzeV6(address, bits) {
  const full = (1n << 128n) - 1n;
  const mask = bits === 0 ? 0n : (full << BigInt(128 - bits)) & full;
  const network = toBig(address) & mask;
  const broadcast = network | (full ^ mask);
  return {
    version: 'IPv6',
    cidr: `${toV6(network)}/${bits}`,
    network: toV6(network),
    mask: toV6(mask),
    first: toV6(bits >= 128 ? network : network + 1n),
    last: toV6(bits >= 128 ? broadcast : broadcast - 1n),
    broadcast: toV6(broadcast),
    hosts: null,
    size: 2n ** BigInt(128 - bits),
    hex: `0x${network.toString(16)}`,
  };
}

export function analyzeSubnet(input) {
  const value = input.trim();
  if (!value) return null;
  const [address, prefix = ''] = value.split('/');
  const bits = prefix === '' ? null : Number(prefix);

  if (isV4(address)) {
    const width = bits == null ? 32 : bits;
    if (!Number.isInteger(width) || width < 0 || width > 32) return { error: 'v4' };
    return analyzeV4(address, width);
  }

  const expanded = groups(address);
  if (address.includes(':') && expanded.length === 8 && expanded.every((group) => /^[0-9a-fA-F]{1,4}$/.test(group))) {
    const width = bits == null ? 128 : bits;
    if (!Number.isInteger(width) || width < 0 || width > 128) return { error: 'v6' };
    return analyzeV6(address, width);
  }

  return { error: 'invalid' };
}