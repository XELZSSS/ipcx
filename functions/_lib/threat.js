import { elapsed, json } from './upstream.js';

export async function fetchTor(ip) {
  try {
    const { relays } = await json(
      `https://onionoo.torproject.org/details?search=${ip}&running=true&fields=nickname,or_addresses,exit_addresses,flags,as,as_name,country`,
      { timeout: 7000 },
    );
    const matches = (relays || []).filter(
      (relay) =>
        (relay.exit_addresses || []).includes(ip) ||
        (relay.or_addresses || []).some((address) => address.replace(/[[\]]/g, '').split(':')[0] === ip),
    );
    if (!matches.length) return { state: 'none' };
    const exit = matches.find((relay) => (relay.flags || []).includes('Exit'));
    const relay = exit || matches[0];
    return {
      state: exit ? 'exit' : 'relay',
      nickname: relay.nickname,
      as: relay.as,
      asName: relay.as_name,
      country: relay.country,
      count: matches.length,
    };
  } catch (error) {
    return { error: error.message };
  }
}

export async function fetchIpQuery(ip) {
  const started = performance.now();
  try {
    const data = await json(`https://api.ipquery.io/${ip}`, { timeout: 8000 });
    return {
      ms: elapsed(started),
      score: data.risk?.risk_score,
      vpn: data.risk?.is_vpn,
      proxy: data.risk?.is_proxy,
      tor: data.risk?.is_tor,
      datacenter: data.risk?.is_datacenter,
      mobile: data.risk?.is_mobile,
      asn: data.isp?.asn,
      org: data.isp?.org,
      isp: data.isp?.isp,
      country: data.location?.country,
      countryCode: data.location?.country_code,
      city: data.location?.city,
      coords:
        data.location?.latitude != null ? `${Number(data.location.latitude).toFixed(4)}, ${Number(data.location.longitude).toFixed(4)}` : '',
      localtime: data.location?.localtime,
      zip: data.location?.zipcode,
      timezone: data.location?.timezone,
    };
  } catch (error) {
    return { error: error.message };
  }
}

export async function fetchFfraud(ip) {
  const started = performance.now();
  try {
    const data = await json(`https://api.ffraud.com/public/ip/${ip}`, { timeout: 10000 });
    return {
      ms: elapsed(started),
      score: data.fraud_score,
      band: data.risk,
      reason: data.reason,
      vpn: data.vpn,
      proxy: data.proxy,
      tor: data.tor,
      relay: data.relay,
      hosting: data.hosting,
      abuser: data.is_abuser,
      recentAbuse: data.recent_abuse,
      residentialProxy: data.is_residential_proxy,
      crawler: data.is_crawler,
      private: data.is_private || data.private,
      mobile: data.mobile,
      shared: data.shared_connection,
      vpnProvider: data.vpn_provider,
      cloudProvider: data.cloud_provider,
      connectionType: data.connection_type,
      confidence: data.confidence,
      tags: data.threat_tags || [],
      subnetAbuse: data.subnet_abuse_ratio,
      subnetAbusers: data.subnet_abuser_count,
      subnetTotal: data.subnet_total_ips,
      timesSeen: data.times_seen,
      firstSeen: data.first_seen,
      lastSeen: data.last_seen,
      rdns: data.rdns_classification,
      abuseContact: data.whois?.abuse_contact,
      allocated: data.whois?.allocated,
      netname: data.whois?.netname,
      whoisStatus: data.whois?.status,
      notice: data.notice,
    };
  } catch (error) {
    return { error: error.message };
  }
}

export async function fetchStopForumSpam(ip) {
  const started = performance.now();
  try {
    const data = await json(`https://api.stopforumspam.com/api?ip=${encodeURIComponent(ip)}&json`, { timeout: 7000 });
    const entry = data.ip || {};
    return {
      ms: elapsed(started),
      appears: Boolean(entry.appears),
      frequency: entry.frequency || 0,
      lastSeen: entry.lastseen || '',
      confidence: entry.confidence ?? null,
      delegated: entry.delegated || '',
    };
  } catch (error) {
    return { error: error.message };
  }
}