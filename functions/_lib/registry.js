import { elapsed, json, stat } from './upstream.js';

function readVcard(entity) {
  const entries = entity.vcardArray && entity.vcardArray[1];
  if (!Array.isArray(entries)) return { name: '', emails: [] };
  const value = (key) => entries.find((entry) => entry[0] === key);
  return {
    name: value('fn')?.[3] || '',
    emails: entries.filter((entry) => entry[0] === 'email').map((entry) => entry[3]),
  };
}

function walkEntities(entities, collected = []) {
  (entities || []).forEach((entity) => {
    const { name, emails } = readVcard(entity);
    collected.push({ handle: entity.handle, roles: entity.roles || [], name, emails });
    walkEntities(entity.entities, collected);
  });
  return collected;
}

const RDAP_BASE = {
  ARIN: 'https://rdap.arin.net/registry/ip/',
  'RIPE NCC': 'https://rdap.db.ripe.net/ip/',
  APNIC: 'https://rdap.apnic.net/ip/',
  LACNIC: 'https://rdap.lacnic.net/rdap/ip/',
  AFRINIC: 'https://rdap.afrinic.net/rdap/ip/',
};

export async function fetchRegistry(ip) {
  const started = performance.now();
  try {
    const { data } = await json(stat('rir', ip), { timeout: 8000 });
    const rir = data.rirs[0]?.rir;
    if (!rir) return { error: 'rir_unassigned' };
    const record = await json(`${RDAP_BASE[rir] || 'https://rdap.org/ip/'}${ip}`, { timeout: 9000 });
    const contacts = walkEntities(record.entities);
    const eventDate = (action) => (record.events || []).find((event) => event.eventAction === action)?.eventDate || '';
    return {
      ms: elapsed(started),
      rir,
      handle: record.handle,
      name: record.name,
      range: record.startAddress && record.endAddress ? `${record.startAddress} – ${record.endAddress}` : '',
      ipVersion: record.ipVersion ? `IPv${String(record.ipVersion).replace(/^v/i, '')}` : '',
      type: record.type,
      country: record.country,
      status: record.status || [],
      registered: eventDate('registration'),
      changed: eventDate('last changed'),
      abuse: [...new Set(contacts.filter((contact) => contact.roles.includes('abuse')).flatMap((contact) => contact.emails))],
      holders: contacts.filter((contact) => contact.name).map((contact) => contact.name),
      remark: record.remarks?.[0]?.description?.[0] || '',
    };
  } catch (error) {
    return { error: error.message };
  }
}

export async function fetchAbuseContact(ip) {
  try {
    const { data } = await json(stat('abuse-contact-finder', ip), { timeout: 7000 });
    return { contacts: data.abuse_contacts || [], rir: data.authoritative_rir || '' };
  } catch (error) {
    return { contacts: [], error: error.message };
  }
}