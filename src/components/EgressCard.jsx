import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Row, Skeleton } from './ui.jsx';

const VERDICT = {
  single: { textKey: 'signal.same', tone: 'ok' },
  split: { textKey: 'signal.diff', tone: 'warn' },
  invalid: { textKey: 'signal.pending', tone: 'muted' },
};

export default function EgressCard({ egress }) {
  const t = useT();

  if (!egress || egress.state === 'running') {
    return (
      <Panel>
        <Head group={t('egress.group')} title={t('egress.title')} />
        <Body>
          <Skeleton lines={4} />
        </Body>
      </Panel>
    );
  }

  const verdict = VERDICT[egress.verdict] || VERDICT.invalid;
  const diverted = (egress.diverted || []).map((row) => `${row.labelKey ? t(row.labelKey) : row.label} ${row.ip}`);

  return (
    <Panel>
      <Head
        group={t('egress.group')}
        title={t('egress.title')}
        aside={<Chip tone={verdict.tone}>{t(verdict.textKey)}</Chip>}
      />
      <Body>
        <ul>
          {(egress.rows || []).map((row) => (
            <li key={row.id} className="flex items-baseline gap-2 border-b border-line/40 py-1.5 last:border-0">
              <span className={`h-1 w-1 shrink-0 ${row.error ? 'bg-muted' : row.ip !== egress.baseline ? 'bg-warn' : 'bg-ok'}`} />
              <span className="w-20 shrink-0 text-body text-ink/85">{row.labelKey ? t(row.labelKey) : row.label}</span>
              <span className="ml-auto shrink-0 font-mono text-data tabular-nums">{row.error ? t('common.fail') : row.ip}</span>
              <span className="w-11 shrink-0 text-right font-mono text-label tabular-nums text-muted">{row.ms != null ? `${row.ms}ms` : '--'}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-2">
          <Row label={t('field.baseEgress')} value={egress.baseline} />
          <Row label={t('field.diverted')} value={diverted.join(' ')} tone={diverted.length ? 'warn' : undefined} />
        </dl>
      </Body>
    </Panel>
  );
}