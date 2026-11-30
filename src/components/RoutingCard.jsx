import { formatDay } from '../../shared/format.js';
import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Label, Panel, Row, Skeleton } from './ui.jsx';

const RPKI = {
  valid: { labelKey: 'routing.rpkiValid', tone: 'ok' },
  invalid: { labelKey: 'routing.rpkiInvalid', tone: 'danger' },
  unknown: { labelKey: 'routing.rpkiUnknown', tone: 'warn' },
};

export default function RoutingCard({ routing, history }) {
  const t = useT();
  if (!routing) {
    return (
      <Panel>
        <Head group={t('routing.group')} title={t('routing.title')} />
        <Body>
          <Skeleton lines={5} />
        </Body>
      </Panel>
    );
  }

  const rpki = routing.rpki ? RPKI[routing.rpki.status] || RPKI.unknown : null;

  return (
    <Panel>
      <Head
        group={t('routing.group')}
        title={t('routing.title')}
        aside={
          <>
            {!routing.error ? <Chip tone={routing.announced ? 'muted' : 'warn'}>{routing.announced ? t('routing.announced') : t('routing.notAnnounced')}</Chip> : null}
            {rpki ? <Chip tone={rpki.tone}>{t(rpki.labelKey)}</Chip> : null}
            {routing.ms ? <span className="font-mono text-label uppercase text-muted">{routing.ms}ms</span> : null}
          </>
        }
      />
      <Body>
        {routing.error ? (
          <Empty text={`${t('routing.overviewFailed')} · ${routing.error}`} tone="warn" />
        ) : (
          <>
            <p className="break-all font-mono text-headline leading-none">{routing.prefix}</p>

            <dl className="mt-3 grid gap-x-8 md:grid-cols-2">
              <Row label={t('field.asnNumber')} value={routing.asns.map((entry) => `AS${entry.asn}`).join(' / ')} />
              <Row label={t('field.announcer')} value={routing.asns.map((entry) => entry.holder).join(' / ')} mono={false} />
              <Row label={t('field.roa')} value={routing.rpki?.roas.join(' · ')} />
              <Row label={t('field.validator')} value={routing.rpki?.validator} />
              <Row label={t('field.ianaBlock')} value={routing.block ? routing.block.name : ''} mono={false} />
              <Row label={t('field.blockHolder')} value={routing.block ? routing.block.desc : ''} mono={false} />
            </dl>

            {routing.related.length ? (
              <div className="mt-3">
                <Label>{t('field.relatedPrefixes')} · {routing.related.length}</Label>
                <div className="mt-1 flex flex-wrap gap-1">
                  {routing.related.slice(0, 8).map((prefix) => (
                    <Chip key={prefix}>{prefix}</Chip>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        {history ? (
          <div className="mt-3 border-t border-line pt-2.5">
            <div className="flex items-baseline gap-2">
              <Label>{t('field.history')}</Label>
              <span className="ml-auto font-mono text-label uppercase text-muted">
                {history.error ? t('common.unavailable') : t('common.ratio', { a: Math.min(6, history.rows.length), b: history.total })}
              </span>
            </div>
            {history.error ? (
              <p className="mt-1.5 text-meta text-warn">{t('routing.historyFailed')} · {history.error}</p>
            ) : history.rows.length ? (
              <ul className="mt-1.5">
                {history.rows.slice(0, 6).map((row) => (
                  <li key={`${row.asn}-${row.prefix}-${row.start}`} className="flex items-baseline gap-2 border-b border-line/40 py-1 last:border-0">
                    <span className="w-16 shrink-0 font-mono text-meta text-ink/85">{row.asn}</span>
                    <span className="min-w-0 flex-1 truncate font-mono text-meta text-muted">{row.prefix}</span>
                    <span className="shrink-0 font-mono text-label text-muted">
                      {formatDay(row.start)} → {formatDay(row.end) || t('routing.now')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-meta text-muted">{t('routing.historyNone')}</p>
            )}
          </div>
        ) : null}
      </Body>
    </Panel>
  );
}