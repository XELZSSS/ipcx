import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LATENCY_GROUPS } from '../shared/config.js';
import { DEFAULT_ACCENT, applyAccent, nextAccent } from './lib/theme.js';
import { formatStamp, isAsn, isDomain, isReserved, isValidIp, setFormatLocale } from '../shared/format.js';
import {
  createProbe,
  fetchAsnProfile,
  fetchDnsData,
  fetchRegistryData,
  fetchRoutingData,
  fetchSelfIp,
  fetchSources,
  fetchThreatData,
  readProbe,
  resolveDomain,
} from './lib/api.js';
import { fetchDnsExit, measureLatency, probeEgress, probeWebRtc } from './lib/probe.js';
import { buildIdentity, buildSignals, scoreSignals } from './lib/signals.js';
import { download, toJson, toMarkdown } from './lib/report.js';
import { buildFacts, loadSnapshots, removeSnapshot, saveSnapshot } from './lib/store.js';
import { DEFAULT_LOCALE, localeTag, translator } from './lib/i18n.js';
import { I18nContext } from './lib/lang.jsx';
import AsnCard from './components/AsnCard.jsx';
import BlacklistCard from './components/BlacklistCard.jsx';
import DataSourcePanel from './components/DataSourcePanel.jsx';
import DnsCompareCard from './components/DnsCompareCard.jsx';
import GlobalProbeCard from './components/GlobalProbeCard.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import IdentityHero from './components/IdentityHero.jsx';
import LatencyTape from './components/LatencyTape.jsx';
import RegistryCard from './components/RegistryCard.jsx';
import ResolveCard from './components/ResolveCard.jsx';
import RiskCard from './components/RiskCard.jsx';
import RoutingCard from './components/RoutingCard.jsx';
import SignalBoard from './components/SignalBoard.jsx';
import SourceGrid from './components/SourceGrid.jsx';
import Tabs from './components/Tabs.jsx';
import ToastStack from './components/ToastStack.jsx';
import ToolsPanel from './components/ToolsPanel.jsx';
import TopBar from './components/TopBar.jsx';
import TopologyCard from './components/TopologyCard.jsx';
import EgressCard from './components/EgressCard.jsx';
import WebRtcCard from './components/WebRtcCard.jsx';
import { Chip, Section } from './components/ui.jsx';

const EMPTY = {
  ip: '',
  domain: '',
  sources: null,
  registry: null,
  abuse: null,
  routing: null,
  history: null,
  neighbours: null,
  dns: null,
  dnsCross: null,
  blacklists: null,
  tor: null,
  ipquery: null,
  ffraud: null,
  sfs: null,
  webrtc: null,
  asn: null,
  domainInfo: null,
};

const TABS = [
  { id: 'profile', index: '01', latin: 'profile' },
  { id: 'risk', index: '02', latin: 'risk' },
  { id: 'network', index: '03', latin: 'network' },
  { id: 'tools', index: '04', latin: 'tools' },
  { id: 'history', index: '05', latin: 'history' },
  { id: 'sources', index: '06', latin: 'sources' },
];

const SHORTCUTS = [
  ['/', 'key.focus'],
  ['?', 'key.help'],
  ['1 – 6', 'key.tabs'],
  ['t', 'key.theme'],
  ['c', 'key.accent'],
  ['Esc', 'key.close'],
];

const SPLIT = 'grid gap-3 lg:grid-cols-3';
const PAIR = 'grid gap-3 lg:grid-cols-2';
const WIDE = 'lg:col-span-2';

const retryOnce = async (job) => {
  try {
    return await job();
  } catch (_) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return job();
  }
};

export default function App() {
  const [locale, setLocale] = useState(() => localStorage.getItem('ipcx-locale') || DEFAULT_LOCALE);
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));
  const [accent, setAccent] = useState(() => localStorage.getItem('ipcx-accent') || DEFAULT_ACCENT);
  const [query, setQuery] = useState('');
  const [report, setReport] = useState(EMPTY);
  const [latency, setLatency] = useState({});
  const [probe, setProbe] = useState(null);
  const [egress, setEgress] = useState(null);
  const [scanning, setScanning] = useState(true);
  const [tab, setTab] = useState('profile');
  const [toasts, setToasts] = useState([]);
  const [snapshots, setSnapshots] = useState(() => loadSnapshots());
  const [help, setHelp] = useState(false);

  const t = useMemo(() => translator(locale), [locale]);
  const text = useRef(t);
  text.current = t;

  const busy = useRef(false);
  const self = useRef('');
  const toastId = useRef(0);
  const scanToken = useRef(0);
  const mainRef = useRef(null);

  useEffect(() => {
    setFormatLocale(locale);
    document.documentElement.lang = localeTag(locale);
    localStorage.setItem('ipcx-locale', locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('ipcx-theme', theme);
  }, [theme]);

  useEffect(() => {
    applyAccent(accent);
    localStorage.setItem('ipcx-accent', accent);
  }, [accent]);

  useEffect(() => {
    const sync = () => document.documentElement.style.setProperty('--scrollbar', `${mainRef.current.offsetWidth - mainRef.current.clientWidth}px`);
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const pushToast = useCallback((message, tone = 'default') => {
    const id = ++toastId.current;
    setToasts((list) => [...list, { id, message, tone }]);
    setTimeout(() => {
      setToasts((list) => list.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
      setTimeout(() => setToasts((list) => list.filter((item) => item.id !== id)), 300);
    }, 2200);
  }, []);

  const copy = useCallback(
    async (value) => {
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch (_) {
        pushToast(text.current('common.copyFailed'), 'danger');
        return;
      }
      pushToast(text.current('common.copied', { value }));
    },
    [pushToast],
  );

  const testTarget = useCallback(async (target) => {
    setLatency((map) => ({ ...map, [target.id]: { state: 'testing' } }));
    try {
      const ms = await measureLatency(target.url);
      setLatency((map) => ({ ...map, [target.id]: { state: 'done', ms } }));
    } catch (_) {
      setLatency((map) => ({ ...map, [target.id]: { state: 'fail' } }));
    }
  }, []);

  const scan = useCallback(
    async (ip, domain = '', info = null) => {
      if (busy.current) return;
      busy.current = true;
      setScanning(true);
      setReport({ ...EMPTY, ip, domain, domainInfo: info });
      setLatency({});
      setTab('profile');
      window.history.replaceState({}, '', `?ip=${encodeURIComponent(ip)}`);

      const token = ++scanToken.current;
      const merge = (patch) => {
        if (scanToken.current === token) setReport((current) => ({ ...current, ...patch }));
      };

      const trackProbe = async () => {
        if (isReserved(ip)) {
          setProbe({ state: 'skip', reason: text.current('toast.reserved') });
          return;
        }
        setProbe({ state: 'running' });
        const started = performance.now();
        try {
          const { id } = await retryOnce(() => createProbe(ip));
          const deadline = Date.now() + 30000;
          while (Date.now() < deadline) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
            const result = await readProbe(id);
            if (result.status !== 'finished') continue;
            if (scanToken.current === token) {
              setProbe({ state: 'done', data: { ...result, ms: Math.round(performance.now() - started) } });
            }
            return;
          }
          throw new Error(text.current('toast.probeTimeout'));
        } catch (error) {
          if (scanToken.current === token) setProbe({ state: 'fail', error: error.message });
        }
      };

      const trackEgress = async () => {
        setEgress({ state: 'running' });
        const [result, dnsExit] = await Promise.all([probeEgress(self.current), fetchDnsExit()]);
        if (scanToken.current === token) setEgress({ state: 'done', ...result, dnsExit });
      };

      const latencyRun = (async () => {
        for (const group of LATENCY_GROUPS) {
          await Promise.all(group.targets.map((target) => testTarget(target)));
        }
      })();

      try {
        const groups = await Promise.allSettled([
          retryOnce(() => fetchSources(ip).then(merge)),
          retryOnce(() => fetchRegistryData(ip).then(merge)),
          retryOnce(() => fetchRoutingData(ip).then(merge)),
          retryOnce(() => fetchThreatData(ip).then(merge)),
          retryOnce(() => fetchDnsData(ip).then(merge)),
          probeWebRtc(self.current).then((webrtc) => merge({ webrtc })),
          trackProbe(),
          trackEgress(),
          latencyRun,
        ]);
        const failed = groups.filter((item) => item.status === 'rejected').length;
        if (failed) pushToast(text.current('toast.partialFail', { count: failed }), 'danger');
      } finally {
        setScanning(false);
        busy.current = false;
      }
    },
    [pushToast, testTarget],
  );

  const scanAsn = useCallback(async (asn) => {
    if (busy.current) return;
    busy.current = true;
    setScanning(true);
    setReport(EMPTY);
    setProbe(null);
    setTab('profile');
    window.history.replaceState({}, '', `?as=${encodeURIComponent(asn)}`);
    try {
      setReport({ ...EMPTY, asn: await retryOnce(() => fetchAsnProfile(asn)) });
    } finally {
      setScanning(false);
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const target = (params.get('ip') || params.get('as') || '').trim();

    const start = async (selfIp) => {
      if (target) {
        setQuery(target);
        if (isAsn(target)) await scanAsn(target.toUpperCase());
        else if (isValidIp(target)) await scan(target);
        else if (isDomain(target)) {
          const resolved = await resolveDomain(target);
          if (cancelled) return;
          if (resolved.ip) await scan(resolved.ip, target, resolved);
          else setScanning(false);
        } else setScanning(false);
        return;
      }
      if (!selfIp) {
        setScanning(false);
        return;
      }
      setQuery(selfIp);
      await scan(selfIp);
    };

    fetchSelfIp()
      .catch(() => '')
      .then((ip) => {
        if (cancelled) return;
        self.current = ip;
        return start(ip);
      })
      .catch(() => {
        if (!cancelled) setScanning(false);
      });

    return () => {
      cancelled = true;
    };
  }, [scan, scanAsn]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (event.key === 'Escape') {
        setHelp(false);
        return;
      }
      if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === '?') {
        event.preventDefault();
        setHelp((value) => !value);
        return;
      }
      if (event.key === 't') {
        setTheme((value) => (value === 'dark' ? 'light' : 'dark'));
        return;
      }
      if (event.key === 'c') {
        setAccent((value) => nextAccent(value));
        return;
      }
      const index = Number(event.key);
      if (index >= 1 && index <= TABS.length) setTab(TABS[index - 1].id);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = query.trim();
    if (busy.current) {
      pushToast(t('toast.busy'));
      return;
    }
    if (isAsn(value)) {
      scanAsn(value.toUpperCase());
      return;
    }
    if (isValidIp(value)) {
      scan(value);
      return;
    }
    if (isDomain(value)) {
      setScanning(true);
      const resolved = await resolveDomain(value);
      setScanning(false);
      if (!resolved.ip) {
        pushToast(t('toast.noRecord'), 'danger');
        return;
      }
      await scan(resolved.ip, value, resolved);
      return;
    }
    pushToast(t('toast.invalidTarget'), 'danger');
  };

  const identity = buildIdentity({
    ip: report.ip,
    domain: report.domain,
    sources: report.sources || [],
    registry: report.registry,
    routing: report.routing,
    locale,
  });

  const signals = report.sources
    ? buildSignals({
        ip: report.ip,
        identity,
        sources: report.sources,
        registry: report.registry,
        routing: report.routing,
        tor: report.tor,
        dns: report.dns,
        dnsCross: report.dnsCross,
        blacklists: report.blacklists,
        webrtc: report.webrtc,
        egress: egress && egress.state === 'done' ? egress : null,
        ipquery: report.ipquery,
        sfs: report.sfs,
        ffraud: report.ffraud,
        t,
      })
    : [];

  const score = scoreSignals(signals);

  const routedAsn = report.routing && !report.routing.error && report.routing.asns.length ? `AS${report.routing.asns[0].asn}` : '';
  const place = [identity.country || identity.countryCode, identity.city].filter(Boolean).join(' · ');

  const exportReport = (format) => {
    if (!report.sources) return;
    const payload = {
      identity,
      signals,
      score,
      report: {
        ...report,
        egress: egress && egress.state === 'done' ? egress : null,
        global: probe?.state === 'done' ? probe.data : null,
      },
    };
    const stamp = formatStamp(new Date().toISOString()).slice(0, 10);
    if (format === 'json') download(`ipcx-${report.ip}-${stamp}.json`, toJson(payload), 'application/json');
    else download(`ipcx-${report.ip}-${stamp}.md`, toMarkdown({ ...payload, t }), 'text/markdown');
    pushToast(t('toast.exported'));
  };

  const saveCurrent = () => {
    if (!report.sources) return;
    setSnapshots(saveSnapshot({ id: String(Date.now()), at: new Date().toISOString(), facts: buildFacts({ identity, score, signals }) }));
    pushToast(t('toast.saved'));
  };

  const tabs = TABS.map((item) => ({ ...item, label: t(`tab.${item.id}`) }));

  const tabContent = {
    profile: (
      <div className="space-y-6">
        <IdentityHero identity={identity} onCopy={copy} />
        <Section index="01" title={t('section.registry')} note={t('note.registry')}>
          <RegistryCard registry={report.registry} abuse={report.abuse} onCopy={copy} />
        </Section>
        <Section index="02" title={t('section.routing')} note={t('note.routing')}>
          <div className={SPLIT}>
            <div className={WIDE}>
              <RoutingCard routing={report.routing} history={report.history} />
            </div>
            <TopologyCard neighbours={report.neighbours} asn={routedAsn} />
          </div>
        </Section>
      </div>
    ),
    risk: (
      <div className="space-y-6">
        <Section index="01" title={t('section.verdict')} note={t('note.verdict', { count: signals.length })}>
          <SignalBoard signals={signals} score={score} />
        </Section>
        <Section index="02" title={t('section.threat')} note={t('note.threat')}>
          <RiskCard ipquery={report.ipquery} ffraud={report.ffraud} />
        </Section>
        <Section index="03" title={t('section.blacklist')} note={t('note.blacklist')}>
          <BlacklistCard blacklists={report.blacklists} />
        </Section>
      </div>
    ),
    network: (
      <div className="space-y-6">
        <Section index="01" title={t('section.resolve')} note={t('note.resolve')}>
          <div className={PAIR}>
            <ResolveCard dns={report.dns} onCopy={copy} />
            <DnsCompareCard dnsCross={report.dnsCross} />
          </div>
        </Section>
        <Section index="02" title={t('section.sources')} note={t('note.sources')}>
          <SourceGrid sources={report.sources} onCopy={copy} />
        </Section>
        <Section index="03" title={t('section.reachability')} note={t('note.reachability')}>
          <div className="space-y-3">
            <GlobalProbeCard probe={probe} />
            <LatencyTape latency={latency} onTest={testTarget} />
          </div>
        </Section>
        <Section index="04" title={t('section.egress')} note={t('note.egress')}>
          <div className="space-y-3">
            <WebRtcCard webrtc={report.webrtc} />
            <EgressCard egress={egress} />
          </div>
        </Section>
      </div>
    ),
    tools: <ToolsPanel />,
    history: <HistoryPanel snapshots={snapshots} onSave={saveCurrent} onRemove={(id) => setSnapshots(removeSnapshot(id))} canSave={Boolean(report.sources)} />,
    sources: <DataSourcePanel />,
  };

  return (
    <I18nContext.Provider value={t}>
      <div className="flex h-dvh flex-col">
        <TopBar
          query={query}
          onQueryChange={setQuery}
          onSubmit={handleSubmit}
          scanning={scanning}
          theme={theme}
          onToggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
          accent={accent}
          onAccentChange={setAccent}
          onExport={exportReport}
          onHelp={() => setHelp((value) => !value)}
          canExport={Boolean(report.sources)}
          locale={locale}
          onLocaleChange={setLocale}
        />

        <main ref={mainRef} className="flex-1 overflow-y-auto [scrollbar-gutter:stable]">
          <div className="mx-auto max-w-shell px-4 pb-16 pt-4 md:px-8 md:pt-5">
            {report.asn ? (
              <AsnCard profile={report.asn} />
            ) : (
              <>
                {report.ip || scanning ? (
                  <>
                    <Tabs tabs={tabs} active={tab} onChange={setTab} />
                    {report.ip && tab !== 'profile' ? (
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border border-line bg-panel px-4 py-2">
                        <span className="font-mono text-data">{report.ip}</span>
                        <span className="text-body text-muted">{place || t('context.unknownPlace')}</span>
                        {identity.asn ? <span className="font-mono text-meta text-muted">{identity.asn}</span> : null}
                        <Chip tone={score.grade === 'A' || score.grade === 'B' ? 'ok' : score.grade === 'F' ? 'danger' : 'warn'}>
                          {score.score} · {score.grade}
                        </Chip>
                        <button
                          type="button"
                          onClick={() => setTab('profile')}
                          className="ml-auto font-mono text-label uppercase text-muted transition-colors hover:text-accent"
                        >
                          {t('context.viewProfile')}
                        </button>
                      </div>
                    ) : null}
                    <div className="mt-4">{tabContent[tab]}</div>
                  </>
                ) : (
                  <div className="mt-4 border border-line bg-panel px-6 py-24 text-center">
                    <p className="font-mono text-label uppercase text-muted">{t('empty.noTarget')}</p>
                    <p className="mt-2 text-body text-muted">{t('empty.target')}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        {help ? (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-canvas/85 p-4" onClick={() => setHelp(false)}>
            <div className="w-full max-w-sm border border-line bg-panel p-5" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-title font-semibold">{t('help.title')}</h2>
                <button type="button" onClick={() => setHelp(false)} className="font-mono text-label uppercase text-muted transition-colors hover:text-ink">
                  esc
                </button>
              </div>
              <ul className="mt-3">
                {SHORTCUTS.map(([key, labelKey]) => (
                  <li key={key} className="flex items-baseline justify-between gap-3 border-b border-line/60 py-1.5 last:border-0">
                    <span className="font-mono text-data text-accent">{key}</span>
                    <span className="text-body text-muted">{t(labelKey)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <ToastStack toasts={toasts} />
      </div>
    </I18nContext.Provider>
  );
}