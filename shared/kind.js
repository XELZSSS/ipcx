const code = (value) => String(value || '').trim().toUpperCase();
export function classifyKind({ registry, sources, network, tor }) {
  const registered = code(registry && !registry.error ? registry.country : '');
  const located = [
    ...new Set(
      (sources || [])
        .filter((source) => !source.error)
        .map((source) => code(source.countryCode))
        .filter(Boolean),
    ),
  ];
  const hostname = String((network && !network.error && network.hostname) || '');

  const evidence = {
    registered: registered || null,
    located,
    registeredType: (registry && !registry.error ? registry.type : '') || null,
    hostname: hostname || null,
    torExit: tor ? tor.state === 'exit' : null,
    proxyFlag: network && !network.error ? Boolean(network.proxy) : null,
    hostingFlag: network && !network.error ? Boolean(network.hosting) : null,
  };

  if (tor && tor.state === 'exit') return { kind: 'proxy', reason: 'tor_exit_list', evidence };
  if (!network || network.error) return { kind: 'unknown', reason: 'no_network_data', evidence };
  if (network.vpn) return { kind: 'proxy', reason: 'vpn_flag', evidence };
  if (network.proxy) return { kind: 'proxy', reason: 'proxy_flag', evidence };
  if (network.hosting) return { kind: 'hosting', reason: 'hosting_flag', evidence };
  if (!registered) return { kind: 'unknown', reason: 'no_registry_country', evidence };
  if (!located.length) return { kind: 'unknown', reason: 'no_geo_country', evidence };
  if (located.length > 1) return { kind: 'broadcast', reason: 'geo_conflict', evidence };
  if (located[0] === registered) return { kind: 'native', reason: 'registry_matches_geo', evidence };
  return { kind: 'broadcast', reason: 'registry_differs_geo', evidence };
}
