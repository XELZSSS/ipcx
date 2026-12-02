# IPCX

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square" />
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&style=flat-square" />
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" />
  <img alt="Cloudflare Pages Functions" src="https://img.shields.io/badge/Cloudflare_Pages-Functions-F38020?logo=cloudflare&logoColor=white&style=flat-square" />
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-5FA04E?logo=nodedotjs&logoColor=white&style=flat-square" />
  <a href="./LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" /></a>
</p>

[中文](./README.zh.md) · English

A simple IP lookup that shows every clue about the current address

## Quick start

```bash
npm install
npm run dev       # Vite, functions/api mounted as middleware
npm run build     # writes dist/
npm run deploy    # publish to Cloudflare Pages
```

## Usage

- Type an IP, a domain or `AS13335`; a domain is resolved to A / AAAA first
- Reports open at `?ip=` or `?as=`, so every lookup is a shareable link
- Export Markdown / JSON reports and save local snapshots from the top bar
- Shortcuts: `/` focuses the field, `1`–`5` switch views, `t` toggles theme, `c` cycles accent

## API

All GET, JSON; edge-cached for 60 s except `/api/ping`, `/api/ip` and `/api/health`

| Route | Returns |
| --- | --- |
| `/api/ip` | Egress address plus `request.cf` country, city, coordinates, ASN, organisation |
| `/api/geo?ip=` | Geo sources with timings and errors |
| `/api/registry?ip=` | RIR, RDAP record, holders and abuse contacts |
| `/api/routing?ip=` | Prefix, origin ASNs, authorisation and registration records, routing check verdict, neighbours, AS list hit |
| `/api/dns?ip=` | PTR, resolver cross-check, forward confirmation, list hits |
| `/api/threat?ip=` | Tor exit list hit, StopForumSpam record and network type (VPN, proxy, Tor, hosting, mobile, residential) |
| `/api/risk?ip=` | Compact geo, list flags and score, used by batch lookups |
| `/api/resolve?domain=` | A / AAAA resolution |
| `/api/asn?asn=` | AS holder, registry, announced prefixes, neighbours |
| `/api/ping?target=` | Creates a global measurement for an IP or domain, returns `{ id }` |
| `/api/ping?id=` | Polls the measurement: per-probe resolved IP, latency and split flag |

Bad input returns 400 (`invalid_ip`, `invalid_domain`, `invalid_asn`, `invalid_target`, `invalid_id`, `reserved_target`), a throttled measurement returns 429 `rate_limited`, other upstream failures return 502 `upstream_failed`

## Sources

- **Geo** — ip.sb, geojs.io
- **Registry** — IANA RDAP bootstrap, then the five RIR servers directly
- **Routing** — BGPKIT v4 (anonymous, no quota)
- **Lists** — Spamhaus DROP, DROPv6, ASN-DROP and FireHOL L1, fetched hourly and matched at the edge for both IPv4 and IPv6
- **Network type** — ip-api.com, keyless and IPv4/IPv6 capable (45 req/min)
- **Reputation & probes** — Tor exit list, StopForumSpam, Globalping

Every call runs inside Pages Functions; a failing upstream only marks its own card

## Scoring

Start at 100 and only subtract, a clean IP scores the full 100, kind and threat findings cost most while RPKI and source agreement only nudge the score, the grade follows the score alone: A ≥ 90, B ≥ 75, C ≥ 55, D ≥ 35, F below, weights live in `shared/score.js`, findings in `shared/evidence.js`, shared by the UI and `/api/risk`, PTR and local signals (egress, WebRTC) are shown but never score

## Deploy

`npm run deploy` wraps `wrangler pages deploy dist`; git integration uses build command `npm run build` and output `dist`; `wrangler.toml` sets only that directory and a compatibility date, and `public/_routes.json` sends `/api/*` to Functions

## Limits

- List matching covers IPv4 via DROP and FireHOL L1 and IPv6 via DROPv6; reserved addresses skip the global probe
- Unauthenticated measurements are capped at 250 per hour, 50 probes each
- The 60 s edge cache returns the same payload for repeat lookups
- Batch lookups cap at 40 addresses with 4 workers; snapshots are local, max 12