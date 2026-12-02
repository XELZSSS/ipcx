# IPCX

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square" />
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&style=flat-square" />
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" />
  <img alt="Cloudflare Pages Functions" src="https://img.shields.io/badge/Cloudflare_Pages-Functions-F38020?logo=cloudflare&logoColor=white&style=flat-square" />
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-5FA04E?logo=nodedotjs&logoColor=white&style=flat-square" />
  <a href="./LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" /></a>
</p>

[English](./README.md) · 中文

简易的 IP 查询，完整查看当前 IP 的全部线索

## 快速开始

```bash
npm install
npm run dev       # Vite，functions/api 挂成 middleware
npm run build     # 输出 dist/
npm run deploy    # 发布到 Cloudflare Pages
```

## 用法

- 搜索框输入 IP、域名或 `AS13335`；域名会先解析 A / AAAA
- 结果地址为 `?ip=` 或 `?as=`，可直接分享
- 顶栏可导出 Markdown / JSON 报告、保存本地快照
- 快捷键：`/` 聚焦输入框，`1`–`5` 切换视图，`t` 切换主题，`c` 换强调色

## 接口

全部 GET、返回 JSON；除 `/api/ping`、`/api/ip`、`/api/health` 外边缘缓存 60 秒

| 路由 | 返回 |
| --- | --- |
| `/api/ip` | 出口地址与 `request.cf` 的国家、城市、坐标、ASN、组织 |
| `/api/geo?ip=` | 地理源结果与耗时 |
| `/api/registry?ip=` | 注册局、RDAP 记录、持有者与滥用联系人 |
| `/api/routing?ip=` | 前缀、起源 AS、授权与登记记录、路由校验结论、邻居、AS 名单命中 |
| `/api/dns?ip=` | 反向解析、解析器交叉、正向确认、名单命中 |
| `/api/threat?ip=` | Tor 出口列表命中、StopForumSpam 记录与网络类型（VPN、代理、Tor、机房、移动、住宅） |
| `/api/risk?ip=` | 精简地理 + 名单标记 + 分数，供批量查询 |
| `/api/resolve?domain=` | A / AAAA 解析 |
| `/api/asn?asn=` | AS 持有者、注册局、宣告前缀、邻居 |
| `/api/ping?target=` | 为 IP 或域名创建全球探测，返回 `{ id }` |
| `/api/ping?id=` | 轮询探测结果：各地解析 IP、延迟与分流标记 |

非法输入返回 400（`invalid_ip`、`invalid_domain`、`invalid_asn`、`invalid_target`、`invalid_id`、`reserved_target`），探测限流返回 429 `rate_limited`，其它上游失败返回 502 `upstream_failed`

## 数据源

- **地理** — ip.sb、geojs.io
- **注册** — IANA RDAP bootstrap 定位，直连五家 RIR
- **路由** — BGPKIT v4（匿名、无配额）
- **名单** — Spamhaus DROP、DROPv6、ASN-DROP、FireHOL L1，每小时拉取后在边缘本地匹配，IPv4 与 IPv6 同时覆盖
- **网络类型** — ip-api.com，免密钥、支持 IPv4/IPv6（45 次/分）
- **信誉与探测** — Tor 出口列表、StopForumSpam、Globalping

所有调用都在 Pages Functions 内完成，单个上游失败只标记自己的卡片

## 评分

从 100 起算，每项证据只做扣分，无问题即为 100，类型与威胁类扣分较重，RPKI 与多源一致性只做小幅调整，等级完全由分数决定：A ≥ 90、B ≥ 75、C ≥ 55、D ≥ 35，其余 F，权重在 `shared/score.js`，判定在 `shared/evidence.js`，前端与 `/api/risk` 共用同一套，反向解析与本机信号（出口、WebRTC）只展示不计分

## 部署

`npm run deploy` 内部执行 `wrangler pages deploy dist`，Git 集成使用构建命令 `npm run build`、输出目录 `dist`；`wrangler.toml` 只设该目录与兼容日期，`public/_routes.json` 把 `/api/*` 交给 Functions

## 限制

- 名单匹配 IPv4 走 DROP 与 FireHOL L1、IPv6 走 DROPv6；保留地址跳过全球探测
- 全球探测未鉴权额度为 250 次/小时、每次最多 50 个探针
- 60 秒边缘缓存会让重复查询拿到同一份结果
- 批量上限 40 个地址、4 个并发；快照存本地，最多 12 条