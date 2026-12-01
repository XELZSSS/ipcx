import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ACCENT, applyAccent, nextAccent } from './lib/theme.js';
import { formatStamp, isAsn, isDomain, isReserved, isValidIp, setFormatLocale } from '../shared/format.js';
import {
  createProbe,
  fetchAsnProfile,
  fetchDnsData,
  fetchRegistryData,
  fetchRoutingData,
  fetchSelf,
  fetchSources,
  fetchThreatData,
  readProbe,
  resolveDomain,
} from './lib/api.js';
import { probeEgress, probeWebRtc } from './lib/probe.js';
import { buildIdentity, buildSignals, scoreSignals } from './lib/signals.js';
import { download, toJson, toMarkdown } from './lib/report.js';
import { buildFacts, loadSnapshots, removeSnapshot, saveSnapshot } from './lib/store.js';
import { DEFAULT_LOCALE, localeTag, translator } from './lib/i18n.js';
import { I18nContext } from './lib/lang.jsx';
import AsnCard from './components/AsnCard.jsx';
import DnsCompareCard from './components/DnsCompareCard.jsx';
import EgressCard from './components/EgressCard.jsx';
import GlobalProbeCard from './components/GlobalProbeCard.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import IdentityHero from './components/IdentityHero.jsx';
import ListsCard from './components/ListsCard.jsx';
import RegistryCard from './components/RegistryCard.jsx';
import ReputationCard from './components/ReputationCard.jsx';
import ResolveCard from './components/ResolveCard.jsx';
import RoutingCard from './components/RoutingCard.jsx';
import SignalBoard from './components/SignalBoard.jsx';
import SourceGrid from './components/SourceGrid.jsx';
import Tabs from './components/Tabs.jsx';
import ToastStack from './components/ToastStack.jsx';
import TopBar from './components/TopBar.jsx';
import TopologyCard from './components/TopologyCard.jsx';
import WebRtcCard from './components/WebRtcCard.jsx';
import { Section } from './components/ui.jsx';

const ToolsPanel = lazy(() => import('./components/ToolsPanel.jsx'));
const SplitPanel = lazy(() => import('./components/SplitPanel.jsx'));
const MapCard = lazy(() => import('./components/MapCard.jsx'));

const EMPTY = {
  ip: '',
  domain: '',
  sources: null,
  registry: null,
  routing: null,
  lists: null,
  dns: null,
  dnsCross: null,
  tor: null,
  sfs: null,
  webrtc: null,
  asn: null,
  domainInfo: null,
};

const TABS = [
  { id: 'profile' },
  { id: 'network' },
  { id: 'risk' },
  { id: 'tools' },
  { id: 'history' },
];

const PERSISTENT = ['tools', 'history'];

const SPLIT = 'grid gap-4 lg:grid-cols-3';
const PAIR = 'grid gap-4 lg:grid-cols-2';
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
  const [probe, setProbe] = useState(null);
  const [egress, setEgress] = useState(null);
  const [scanning, setScanning] = useState(true);
  const [tab, setTab] = useState('profile');
  const [toasts, setToasts] = useState([]);
  const [snapshots, setSnapshots] = useState(() => loadSnapshots());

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


  const scan = useCallback(
    async (ip, domain = '', info = null) => {
      if (busy.current) return;
      busy.current = true;
      setScanning(true);
      setReport({ ...EMPTY, ip, domain, domainInfo: info });
      setProbe(null);
      setEgress(null);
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
          const { id } = await retryOnce(() => createProbe(domain || ip));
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
        const result = await probeEgress(self.current);
        if (scanToken.current === token) setEgress({ state: 'done', ...result });
      };

      try {
        const groups = await Promise.allSettled([
          fetchSources(ip).then(merge),
          fetchRegistryData(ip).then(merge),
          fetchRoutingData(ip).then(merge),
          fetchThreatData(ip).then(merge),
          fetchDnsData(ip).then(merge),
          probeWebRtc(self.current).then((webrtc) => merge({ webrtc })),
          trackProbe(),
          trackEgress(),
        ]);
        const failed = groups.filter((item) => item.status === 'rejected').length;
        if (failed) pushToast(text.current('toast.partialFail', { count: failed }), 'danger');
      } finally {
        setScanning(false);
        busy.current = false;
      }
    },
    [pushToast],
  );

  const scanAsn = useCallback(async (asn) => {
    if (busy.current) return;
    busy.current = true;
    setScanning(true);
    setReport(EMPTY);
    setProbe(null);
    setEgress(null);
    setTab('profile');
    window.history.replaceState({}, '', `?as=${encodeURIComponent(asn)}`);
    try {
      setReport({ ...EMPTY, asn: await fetchAsnProfile(asn) });
    } catch (error) {
      setReport({ ...EMPTY, asn: { error: error.message || 'failed' } });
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

    fetchSelf()
      .then((data) => data.ip || '')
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
      if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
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
      try {
        const resolved = await resolveDomain(value);
        if (!resolved.ip) {
          pushToast(t('toast.noRecord'), 'danger');
          return;
        }
        await scan(resolved.ip, value, resolved);
      } catch (error) {
        pushToast(error.message || t('toast.invalidTarget'), 'danger');
      } finally {
        setScanning(false);
      }
      return;
    }
    pushToast(t('toast.invalidTarget'), 'danger');
  };

  const identity = useMemo(
    () =>
      buildIdentity({
        ip: report.ip,
        domain: report.domain,
        sources: report.sources || [],
        registry: report.registry,
        routing: report.routing,
        locale,
      }),
    [report.ip, report.domain, report.sources, report.registry, report.routing, locale],
  );

  const signals = useMemo(
    () =>
      report.sources
        ? buildSignals({
            ip: report.ip,
            identity,
            sources: report.sources,
            registry: report.registry,
            routing: report.routing,
            tor: report.tor,
            dns: report.dns,
            dnsCross: report.dnsCross,
            lists: report.lists,
            sfs: report.sfs,
            webrtc: report.webrtc,
            egress: egress && egress.state === 'done' ? egress : null,
            t,
          })
        : [],
    [report, egress, identity, t],
  );

  const score = useMemo(() => scoreSignals(signals), [signals]);

  const routedAsn = report.routing?.asn ? `AS${report.routing.asn}` : '';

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
        <Section index="01" title={t('section.map')}>
          <Suspense fallback={<div className="h-80 w-full border border-line bg-panel" />}>
            <MapCard identity={identity} theme={theme} />
          </Suspense>
        </Section>
        <Section index="02" title={t('section.registry')}>
          <RegistryCard registry={report.registry} onCopy={copy} />
        </Section>
        <Section index="03" title={t('section.routing')}>
          <div className={SPLIT}>
            <div className={WIDE}>
              <RoutingCard routing={report.routing} />
            </div>
            <TopologyCard neighbours={report.routing?.neighbours} asn={routedAsn} />
          </div>
        </Section>
      </div>
    ),
    risk: (
      <div className="space-y-6">
        <Section index="01" title={t('section.verdict')}>
          <SignalBoard signals={signals} score={score} />
        </Section>
        <Section index="02" title={t('section.reputation')}>
          <ReputationCard tor={report.tor} sfs={report.sfs} />
        </Section>
        <Section index="03" title={t('section.lists')}>
          <ListsCard lists={report.lists} asndrop={report.routing?.asndrop} />
        </Section>
      </div>
    ),
    network: (
      <div className="space-y-6">
        <Section index="01" title={t('section.resolve')}>
          <div className={PAIR}>
            <ResolveCard dns={report.dns} onCopy={copy} />
            <DnsCompareCard dnsCross={report.dnsCross} />
          </div>
        </Section>
        <Section index="02" title={t('section.sources')}>
          <SourceGrid sources={report.sources} onCopy={copy} />
        </Section>
        <Section index="03" title={t('section.split')}>
          <div className="space-y-3">
            <SplitPanel />
          </div>
        </Section>
        <Section index="04" title={t('section.reachability')}>
          <div className="space-y-3">
            <GlobalProbeCard probe={probe} />
          </div>
        </Section>
        <Section index="05" title={t('section.egress')}>
          <div className="space-y-3">
            <WebRtcCard webrtc={report.webrtc} />
            <EgressCard egress={egress} />
          </div>
        </Section>
      </div>
    ),
    tools: <ToolsPanel />,
    history: <HistoryPanel snapshots={snapshots} onSave={saveCurrent} onRemove={(id) => setSnapshots(removeSnapshot(id))} canSave={Boolean(report.sources)} />,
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
                <Tabs tabs={tabs} active={tab} onChange={setTab} />
                <div className="mt-4">
                  <Suspense fallback={<div className="border border-line bg-panel px-6 py-24 text-center font-mono text-label uppercase text-muted">{t('empty.target')}</div>}>
                    {report.ip || scanning || PERSISTENT.includes(tab) ? (
                      tabContent[tab]
                    ) : (
                      <div className="border border-line bg-panel px-6 py-24 text-center font-mono text-label uppercase text-muted">
                        {t('empty.target')}
                      </div>
                    )}
                  </Suspense>
                </div>
              </>
            )}
          </div>
        </main>


        <ToastStack toasts={toasts} />
      </div>
    </I18nContext.Provider>
  );
}