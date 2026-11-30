import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Label, Panel, Row, Skeleton } from './ui.jsx';

const VERDICT = {
  single: { textKey: 'egress.consistent', tone: 'ok' },
  split: { textKey: 'egress.split', tone: 'warn' },
  invalid: { textKey: 'egress.unknown', tone: 'muted' },
};

export default function EgressCard({ egress }) {
  const t = useT();
  if (!egress || egress.state === 'running') {
    return (
      <Panel>
        <Head group={t('egress.group')} title={t('egress.title')} aside={<span className="font-mono text-label uppercase text-muted">{t('common.detecting')}</span>} />
        <Body>
          <Skeleton lines={6} />
        </Body>
      </Panel>
    );
  }

  if (egress.state === 'fail') {
    return (
      <Panel>
        <Head group={t('egress.group')} title={t('egress.title')} />
        <Body>
          <Empty text={`${t('egress.failed')} · ${egress.error}`} tone="warn" />
        </Body>
      </Panel>
    );
  }

  const verdict = VERDICT[egress.verdict] || VERDICT.invalid;
  const divertedLabels = egress.diverted.map((row) => `${row.labelKey ? t(row.labelKey) : row.label} (${row.ip})`);

  return (
    <Panel>
      <Head
        group={t('egress.group')}
        title={t('egress.title')}
        aside={
          <>
            <Chip tone={verdict.tone}>{t(verdict.textKey)}</Chip>
            <span className="font-mono text-label uppercase text-muted">{t('egress.count', { count: egress.ips.length })}</span>
          </>
        }
      />
      <Body>
        <ul>
          {egress.rows.map((row) => {
            const diverted = Boolean(row.ip) && row.ip !== egress.baseline;
            return (
              <li key={row.id} className="flex items-baseline gap-2 border-b border-line/40 py-1.5 last:border-0">
                <span className={`h-1 w-1 shrink-0 ${row.error ? 'bg-muted' : diverted ? 'bg-warn' : 'bg-ok'}`} />
                <span className="w-20 shrink-0 text-body text-ink/85">{row.labelKey ? t(row.labelKey) : row.label}</span>
                <span className="min-w-0 flex-1 truncate font-mono text-label uppercase text-muted">{row.noteKey ? t(row.noteKey) : row.note}</span>
                <span className={`shrink-0 font-mono text-data tabular-nums ${row.error ? 'text-muted' : diverted ? 'text-warn' : 'text-ink'}`}>
                  {row.error ? t('common.fail') : row.ip}
                </span>
                <span className="w-11 shrink-0 text-right font-mono text-label tabular-nums text-muted">{row.ms != null ? `${row.ms}ms` : '--'}</span>
              </li>
            );
          })}
        </ul>

        <dl className="mt-2">
          <Row label={t('field.baseEgress')} value={egress.baseline} />
          <Row label={t('field.diverted')} value={divertedLabels.join(' / ') || t('common.none')} tone={divertedLabels.length ? 'warn' : undefined} />
          <Row
            label={t('field.dnsExit')}
            value={egress.dnsExit?.error ? `${t('common.fail')} · ${egress.dnsExit.error}` : [egress.dnsExit?.ip, egress.dnsExit?.geo].filter(Boolean).join(' · ') || '--'}
          />
        </dl>

        <Label className="mt-2">
          {egress.verdict === 'split'
            ? t('egress.splitNote')
            : egress.verdict === 'single'
              ? t('egress.consistentNote', { count: egress.observed })
              : t('egress.unknownNote')}
        </Label>
      </Body>
    </Panel>
  );
}