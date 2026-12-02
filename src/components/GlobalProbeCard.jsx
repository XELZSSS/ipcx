import { flagOf } from '../../shared/format.js';
import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Skeleton } from './ui.jsx';

export default function GlobalProbeCard({ probe }) {
  const t = useT();
  const data = probe?.data;

  if (probe?.state === 'skip' || probe?.state === 'fail' || (probe?.state === 'done' && !data)) {
    return (
      <Panel>
        <Head group={t('probe.group')} title={t('probe.title')} aside={probe?.state === 'fail' ? <Chip tone="muted">{t('common.fail')}</Chip> : null} />
        <Body>
          <p className="text-label font-medium uppercase tracking-wider text-muted">--</p>
        </Body>
      </Panel>
    );
  }

  if (!data) {
    return (
      <Panel>
        <Head group={t('probe.group')} title={t('probe.title')} />
        <Body>
          <Skeleton lines={4} />
        </Body>
      </Panel>
    );
  }

  const unreachable = !data.reachable;
  const tone = unreachable ? 'danger' : data.split ? 'warn' : 'ok';
  const label = unreachable ? t('probe.unreachable') : data.split ? t('probe.split') : t('probe.uniform');

  return (
    <Panel>
      <Head group={t('probe.group')} title={t('probe.title')} aside={<Chip tone={tone}>{label}</Chip>} />
      <Body>
        <ul>
          {(data.probes || []).map((item, index) => (
            <li key={`${item.country}-${index}`} className="border-b border-line/40 py-1.5 last:border-0">
              <div className="flex items-baseline gap-2 font-mono text-body">
                <span className="w-5 shrink-0">{flagOf(item.country)}</span>
                <span className="min-w-0 flex-1 truncate">{item.city || item.country}</span>
                <span className="max-w-[46%] shrink-0 truncate text-muted">{item.ip || '--'}</span>
                <span className="w-11 shrink-0 text-right tabular-nums">{item.avg != null ? `${item.avg.toFixed(0)}ms` : t('probe.loss')}</span>
              </div>
              <div className="mt-1 h-[3px] w-full bg-line/50">
                <div
                  className={`h-[3px] ${item.avg != null && item.avg < 200 ? 'bg-ok/70' : item.avg != null && item.avg <= 600 ? 'bg-warn/70' : 'bg-danger/70'}`}
                  style={{ width: `${item.avg != null ? Math.min(100, Math.max(3, Math.round((item.avg / 400) * 100))) : 0}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-meta tabular-nums text-muted">
          {data.reachable}/{data.total}
          {data.split ? ` · ${data.ips.length} IP` : ''}
        </p>
      </Body>
    </Panel>
  );
}
