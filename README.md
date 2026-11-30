# IPCX

Look up any IP, domain or ASN and get geography, registry, routing, DNS, threat intelligence and global reachability in one pass, scored 0–100

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square" />
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&style=flat-square" />
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" />
  <img alt="Cloudflare Pages Functions" src="https://img.shields.io/badge/Cloudflare_Pages-Functions-F38020?logo=cloudflare&logoColor=white&style=flat-square" />
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-5FA04E?logo=nodedotjs&logoColor=white&style=flat-square" />
  <img alt="JavaScript ESM" src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black&style=flat-square" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" />
</p>

[中文](./README.zh.md) · English

## Features

- **One scan, five routes** — geo, registry, routing, DNS and threat lookups run in parallel alongside browser-side probes
- **16 signals, one score** — Tor, hosting, reserved ranges, RPKI, forward-confirmed rDNS, DNSBL, WebRTC leaks, egress splits and three risk feeds combine into 0–100 and an A–F grade
- **Six views** — profile, risk, network, tools, history, sources
- **Batch and subnet tools** — up to 40 addresses per run with CSV export, plus IPv4 / IPv6 subnet maths
- **Export and history** — Markdown / JSON reports, and local snapshots you can diff field by field
- **Bilingual and themeable** — Chinese / English, light / dark, six accents, keyboard shortcuts

## Quick start

```bash
npm install
npm run dev       # Vite, functions/api mounted as middleware
npm run preview   # build, then wrangler pages dev
npm run build     # writes dist/
npm run deploy    # publish to Cloudflare Pages
```

Node 22 or newer

## Usage

Type an IP, a domain or `AS13335` in the search field; a domain is resolved to A / AAAA first, and `/` focuses the field
Reports open at `?ip=` or `?as=`, so every lookup is a shareable link
Markdown / JSON export and snapshot saving sit in the top bar

## API

All routes are GET and return JSON, edge-cached for 60 s except `/api/ping`, `/api/ip` and `/api/health`

| Route | Returns |
| --- | --- |
| `/api/ip` | Egress address from `CF-Connecting-IP` |
| `/api/geo?ip=` | Four geo providers with timings and errors |
| `/api/registry?ip=` | RIR, RDAP record, abuse contacts |
| `/api/routing?ip=` | Prefix, RPKI validation, announcement history, neighbour ASNs |
| `/api/dns?ip=` | PTR, three-resolver cross-check, 12 DNSBL zones |
| `/api/threat?ip=` | Tor, IPQuery, FFRaud, StopForumSpam |
| `/api/risk?ip=` | IPQuery only, used by batch lookups |
| `/api/resolve?domain=` | A / AAAA resolution |
| `/api/asn?asn=` | AS overview, announced prefixes, neighbours |
| `/api/ping?ip=` | Creates a Globalping measurement, returns `{ id }` |
| `/api/ping?id=` | Polls it; probe details once `finished` |
| `/api/health` | `{ ok: true }` |

Bad input returns 400 with a code — `invalid_ip`, `invalid_domain`, `invalid_asn`, `invalid_id`, `reserved_target` — and upstream failures return 502 `upstream_failed`

## How it works

- **Edge only** — every third-party call runs inside Pages Functions with 5–15 s timeouts and a 60 s edge cache; errors come back as fields, so one dead upstream never kills a scan
- **Retries and clean cache** — 429, 5xx and network failures retry three times inside a 9 s window; only payloads without an `error` field enter the 60 s edge cache, so a throttled lookup is never served from cache
- **Subrequest budget** — 50 per request is the Free-plan ceiling; `/api/dns` uses 17 and `/api/threat` 4, the rest four or fewer, and retries keep the worst case at 39 and 10
- **Resolver failover** — forward confirmation, DNSBL and domain lookups try Cloudflare, then AliDNS, then Google, so one unreachable resolver never decides the verdict
  Globalping is split into create and poll, advanced every 1.5 s for up to 30 s
- **Sources** — geo from ipinfo.io, ipapi.is, iplocation.net and ip2location.io; registry and routing from RIPE stat plus RDAP across five RIRs; DNS from Cloudflare, Google and AliDNS DoH with 12 DNSBL zones; threat from Onionoo, IPQuery, FFRaud and StopForumSpam
  Every endpoint lives in `shared/config.js`
- **Scoring** — `danger` costs 16 points and `warn` 7, starting at 100: A ≥ 90, B ≥ 75, C ≥ 55, D ≥ 35, F below
  Implemented in `src/lib/signals.js`

## Deployment

```bash
npx wrangler pages deploy dist   # creates the project on first run
```

Git integration: build command `npm run build`, output `dist`, `NODE_VERSION=22`
`wrangler.toml` only sets `pages_build_output_dir` and a compatibility date — no KV, D1 or R2
`public/_routes.json` sends `/api/*` to Functions and serves everything else statically

## Limits

- Free upstreams may throttle; a failing source only marks its own card
- The 60 s edge cache can return the same payload for repeat lookups
- DNSBL checks are IPv4-only, and reserved addresses skip Globalping
- Batch lookups cap at 40 addresses with 4 workers; snapshots are local, max 12, and do not sync across devices

## License

MIT — see [LICENSE](LICENSE)