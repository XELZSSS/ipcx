# IPCX

输入一个 IP、域名或 ASN，一次查询拿到地理位置、注册信息、路由、DNS、威胁情报与全球可达性，并给出 0–100 评分

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square" />
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&style=flat-square" />
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" />
  <img alt="Cloudflare Pages Functions" src="https://img.shields.io/badge/Cloudflare_Pages-Functions-F38020?logo=cloudflare&logoColor=white&style=flat-square" />
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-5FA04E?logo=nodedotjs&logoColor=white&style=flat-square" />
  <img alt="JavaScript ESM" src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black&style=flat-square" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" />
</p>

中文 · [English](./README.md)

## 功能说明

- **一次扫描，五条接口** —— geo、注册、路由、DNS、威胁并行执行，并叠加浏览器侧探测
- **16 项信号，一个评分** —— Tor、托管商、保留地址、RPKI、正向确认、DNSBL、WebRTC 泄露、出口分流与三路风险数据合成 0–100 分和 A–F 等级
- **六个视图** —— 画像、风险、网络、工具、记录、数据源
- **批量与子网工具** —— 单次最多 40 个地址并导出 CSV，支持 IPv4 / IPv6 子网计算
- **导出与记录** —— Markdown / JSON 报告，本地快照可逐字段对比
- **双语与主题** —— 中英文切换、明暗主题、6 套强调色、键盘快捷键

## 快速开始

```bash
npm install
npm run dev       # Vite，functions/api 以中间件挂载
npm run preview   # 先构建，再 wrangler pages dev
npm run build     # 输出 dist/
npm run deploy    # 发布到 Cloudflare Pages
```

Node 22 或更高版本

## 使用

在搜索框输入 IP、域名或 `AS13335`，域名会先解析 A / AAAA，按 `/` 聚焦搜索框
报告可用 `?ip=`、`?as=` 直接打开，因此每次查询都是可分享的链接
Markdown / JSON 导出与保存快照都在顶部栏

## API

全部 GET，返回 JSON；除 `/api/ping`、`/api/ip`、`/api/health` 外边缘缓存 60 秒

| 路由 | 返回 |
| --- | --- |
| `/api/ip` | 取自 `CF-Connecting-IP` 的出口地址 |
| `/api/geo?ip=` | 四家地理源，含耗时与错误 |
| `/api/registry?ip=` | RIR、RDAP 记录、滥用联系人 |
| `/api/routing?ip=` | 前缀、RPKI 校验、宣告历史、邻居 AS |
| `/api/dns?ip=` | PTR、三解析器交叉、12 个 DNSBL |
| `/api/threat?ip=` | Tor、IPQuery、FFRaud、StopForumSpam |
| `/api/risk?ip=` | 仅 IPQuery，批量核查使用 |
| `/api/resolve?domain=` | A / AAAA 解析 |
| `/api/asn?asn=` | AS 概览、宣告前缀、邻居 |
| `/api/ping?ip=` | 创建 Globalping 测量，返回 `{ id }` |
| `/api/ping?id=` | 轮询测量，`finished` 后返回探针明细 |
| `/api/health` | `{ ok: true }` |

参数非法返回 400 与错误码 `invalid_ip`、`invalid_domain`、`invalid_asn`、`invalid_id`、`reserved_target`；上游异常返回 502 `upstream_failed`

## 工作原理

- **只在边缘发起请求** —— 第三方调用全部在 Pages Functions 内完成，5–15 秒超时、60 秒边缘缓存；错误以字段返回，单个上游挂掉不影响整次扫描
- **重试与干净缓存** —— 429、5xx 与网络错误在 9 秒窗口内最多重试三次；只有不含 `error` 字段的结果才写入 60 秒边缘缓存，被限流的响应不会被缓存复用
- **子请求预算** —— 单请求上限 50 个（免费版）：`/api/dns` 用 17 个、`/api/threat` 用 4 个，其余四个以内；计入重试后最坏 39 与 10 个
- **解析器故障转移** —— 正向确认、DNSBL 与域名解析按 Cloudflare → AliDNS → Google 依次尝试，单家不可达不影响结论
  Globalping 拆成创建与轮询，每 1.5 秒推进，最长 30 秒
- **数据源** —— 地理来自 ipinfo.io、ipapi.is、iplocation.net、ip2location.io；注册与路由来自 RIPE stat 加五家 RIR 的 RDAP；DNS 用 Cloudflare、Google、AliDNS 三家 DoH 加 12 个 DNSBL；威胁来自 Onionoo、IPQuery、FFRaud、StopForumSpam
  所有端点声明在 `shared/config.js`
- **评分** —— `danger` 扣 16 分、`warn` 扣 7 分，从 100 起算：A ≥ 90、B ≥ 75、C ≥ 55、D ≥ 35，更低为 F
  实现见 `src/lib/signals.js`

## 部署

```bash
npx wrangler pages deploy dist   # 首次运行创建项目
```

Git 集成：构建命令 `npm run build`，输出目录 `dist`，环境变量 `NODE_VERSION=22`
`wrangler.toml` 只声明 `pages_build_output_dir` 与兼容日期，无需 KV / D1 / R2
`public/_routes.json` 把 `/api/*` 交给 Functions，其余按静态资源处理

## 限制

- 上游都是免费接口，可能限流；单源失败只标记自己那张卡
- 60 秒边缘缓存会让重复查询拿到同一份结果
- DNSBL 仅支持 IPv4，保留地址不发起 Globalping
- 批量核查上限 40 个地址、4 路并发；快照仅存本地，上限 12 条，不跨设备同步

## 许可证

MIT，见 [LICENSE](LICENSE)