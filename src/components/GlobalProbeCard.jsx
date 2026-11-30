import { useT } from '../lib/lang.jsx';
import { errorText } from '../lib/i18n.js';
import { flagOf, latencyTone } from '../../shared/format.js';
import { Body, Chip, Empty, Head, Panel, Skeleton, TONE_TEXT } from './ui.jsx';

export default function GlobalProbeCard({ probe }) {
  const t = useT();
  if (probe?.state === 'skip') {
    return (
      <Panel>
        <Head group={t('probe.group')} title={t('probe.title')} aside={<span className="font-mono text-label uppercase text-muted">{t('common.notSupported')}</span>} />
        <Body>
          <Empty text={probe.reason} />
        </Body>
      </Panel>
    );
  }

  if (!probe || probe.state === 'running') {
    return (
      <Panel>
        <Head group={t('probe.group')} title={t('probe.title')} aside={<span className="font-mono text-label uppercase text-muted">{t('common.detecting')}</span>} />
        <Body>
          <Skeleton lines={6} />
        </Body>
      </Panel>
    );
  }

  if (probe.state === 'fail') {
    return (
      <Panel>
        <Head group={t('probe.group')} title={t('probe.title')} />
        <Body>
          <Empty text={`${t('probe.failed')} · ${errorText(t, probe.error)}`} tone="warn" />
        </Body>
      </Panel>
    );
  }

  const data = probe.data;
  const tone = data.reachable === data.total ? 'ok' : data.reachable ? 'warn' : 'danger';

  return (
    <Panel>
      <Head
        group={t('probe.group')}
        title={t('probe.title')}
        aside={
          <>
            <Chip tone={tone}>
              {t('probe.reachable', { a: data.reachable, b: data.total })}
            </Chip>
            <span className="font-mono text-label uppercase text-muted">{(data.ms / 1000).toFixed(1)}s</span>
          </>
        }
      />
      <Body>
        <ul>
          {data.probes.map((item) => {
            const level = item.avg == null ? 'danger' : latencyTone(item.avg);
            return (
              <li key={`${item.country}-${item.city}-${item.network}`} className="border-b border-line/40 py-1.5 last:border-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-base leading-none">{flagOf(item.country)}</span>
                  <span className="font-mono text-body text-ink/85">{item.city || item.country}</span>
                  <span className="truncate font-mono text-label uppercase text-muted">
                    {item.network} · {item.asn}
                  </span>
                  <span className={`ml-auto shrink-0 font-mono text-meta tabular-nums ${TONE_TEXT[level]}`}>
                    {item.avg != null ? `${item.avg.toFixed(1)}ms` : t('probe.unreachable')}
                  </span>
                </div>
                <div className="mt-1 h-[2px] w-full bg-line/50">
                  <div
                    className={`h-[2px] ${level === 'ok' ? 'bg-ok/70' : level === 'warn' ? 'bg-warn/70' : 'bg-danger/70'}`}
                    style={{ width: item.avg != null ? `${Math.min(100, Math.max(3, (item.avg / 400) * 100))}%` : 0 }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        {data.fastest ? (
          <p className="mt-2 font-mono text-label uppercase text-muted">
            {t('probe.summary', { fast: data.fastest.city, fastMs: data.fastest.avg.toFixed(1), slow: data.slowest.city, slowMs: data.slowest.avg.toFixed(1) })}
          </p>
        ) : null}
      </Body>
    </Panel>
  );
}