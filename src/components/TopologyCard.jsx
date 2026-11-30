import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Label, Panel, Skeleton } from './ui.jsx';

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

  if (neighbours.error || !neighbours.peers.length) {
    return (
      <Panel>
        <Head group={t('topology.group')} title={t('topology.title')} aside={asn ? <Chip>{asn}</Chip> : null} />
        <Body>
          <Empty text={neighbours.error ? `${t('topology.failed')} · ${neighbours.error}` : t('topology.empty')} tone="warn" />
        </Body>
      </Panel>
    );
  }

  const counts = neighbours.counts;
  const peak = Math.max(...neighbours.peers.map((peer) => peer.power), 1);

  return (
    <Panel>
      <Head
        group={t('topology.group')}
        title={t('topology.title')}
        aside={
          <>
            <Chip>{asn || 'AS'}</Chip>
            <span className="font-mono text-label uppercase text-muted">{t('topology.unique', { value: counts.unique ?? '--' })}</span>
          </>
        }
      />
      <Body>
        <div className="flex flex-wrap items-center gap-1">
          <Chip>{t('topology.upstream', { value: counts.left ?? 0 })}</Chip>
          <Chip>{t('topology.downstream', { value: counts.right ?? 0 })}</Chip>
          <Chip>{t('topology.uncertain', { value: counts.uncertain ?? 0 })}</Chip>
        </div>
        <ul className="mt-2">
          {neighbours.peers.map((peer) => (
            <li key={peer.asn} className="border-b border-line/40 py-1.5 last:border-0">
              <div className="flex items-baseline gap-2">
                <span className="w-20 shrink-0 font-mono text-body text-ink/85">{peer.asn}</span>
                <span className="font-mono text-label uppercase text-muted">{t(`topology.kind.${peer.kind}`)}</span>
                <span className="ml-auto shrink-0 font-mono text-label tabular-nums text-muted">{peer.power}</span>
              </div>
              <div className="mt-1 h-[2px] w-full bg-line/50">
                <div className="h-[2px] bg-accent/60" style={{ width: `${Math.max(3, Math.round((peer.power / peak) * 100))}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <Label className="mt-2">{t('topology.note')}</Label>
      </Body>
    </Panel>
  );
}