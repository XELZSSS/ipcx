import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Panel, Skeleton } from './ui.jsx';

export default function TopologyCard({ neighbours, asn }) {
  const t = useT();
  if (!neighbours) {
    return (
      <Panel>
        <Head group={t('topology.group')} title={t('topology.title')} />
        <Body>
          <Skeleton lines={5} />
        </Body>
      </Panel>
    );
  }

  if (neighbours.error || !(neighbours.peers || []).length) {
    return (
      <Panel>
        <Head group={t('topology.group')} title={t('topology.title')} aside={asn ? <Chip>{asn}</Chip> : null} />
        <Body>
          <Empty text={neighbours.error ? `${t('topology.failed')} · ${neighbours.error}` : t('topology.empty')} tone="warn" />
        </Body>
      </Panel>
    );
  }

  const counts = neighbours.counts || {};
  const rows = [
    { key: 'upstream', value: counts.upstream ?? 0 },
    { key: 'downstream', value: counts.downstream ?? 0 },
    { key: 'adjacent', value: counts.adjacent ?? 0 },
    { key: 'mixed', value: counts.mixed ?? 0 },
  ];
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const peak = Math.max(...(neighbours.peers || []).map((peer) => peer.power), 1);

  return (
    <Panel>
      <Head
        group={t('topology.group')}
        title={t('topology.title')}
        aside={
          <>
            <Chip>{asn || 'AS'}</Chip>
            <span className="text-label font-medium uppercase tracking-wider text-muted">{t('topology.unique', { value: total })}</span>
          </>
        }
      />
      <Body>
        <div className="flex flex-wrap items-center gap-1">
          {rows.map((row) => (
            <Chip key={row.key}>{t(`topology.${row.key}`, { value: row.value })}</Chip>
          ))}
        </div>
        <ul className="mt-2">
          {(neighbours.peers || []).map((peer) => (
            <li key={peer.asn} className="border-b border-line/40 py-1.5 last:border-0">
              <div className="flex items-baseline gap-2">
                <span className="w-20 shrink-0 font-mono text-body text-ink/85">{peer.asn}</span>
                <span className="text-meta text-muted">{t(`topology.relation.${peer.relation}`)}</span>
                <span className="ml-auto shrink-0 font-mono text-meta tabular-nums text-muted">{peer.power}</span>
              </div>
              <div className="mt-1 h-[3px] w-full bg-line/50">
                <div className="h-[3px] bg-accent/60" style={{ width: `${Math.max(3, Math.round((peer.power / peak) * 100))}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Body>
    </Panel>
  );
}
