import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Label, Panel, Row, Skeleton } from './ui.jsx';

const RPKI = {
  valid: { labelKey: 'signal.valid', tone: 'ok' },
  invalid: { labelKey: 'signal.invalid', tone: 'danger' },
  unknown: { labelKey: 'signal.unknown', tone: 'warn' },
};

export default function RoutingCard({ routing }) {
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
  const origins = routing.observed?.origins || [];
  const irr = routing.irr?.rows || [];
  const roa = routing.roa || {};
  const authorization = roa.count ? [`AS${routing.asn}`, roa.maxLen, roa.ta].filter(Boolean).join(' · ') : '';

  return (
    <Panel>
      <Head
        group={t('routing.group')}
        title={t('routing.title')}
        aside={
          <>
            {!routing.error ? (
              <Chip tone={routing.announced ? 'muted' : 'warn'}>{routing.announced ? t('routing.announced') : t('routing.notAnnounced')}</Chip>
            ) : null}
            {rpki ? <Chip tone={rpki.tone}>{t(rpki.labelKey)}</Chip> : null}
            {routing.observed?.moas ? <Chip tone="warn">{t('routing.multiOrigin')}</Chip> : null}
            {routing.country ? <Chip>{routing.country}</Chip> : null}
            {routing.ms ? <span className="font-mono text-label uppercase text-muted">{routing.ms}ms</span> : null}
          </>
        }
      />
      <Body>
        {routing.error ? (
          <Empty text={t('routing.overviewFailed')} tone="warn" />
        ) : (
          <>
            <p className="break-all font-mono text-headline leading-none">{routing.prefix || '--'}</p>

            <dl className="mt-3 grid gap-x-8 md:grid-cols-2">
              <Row label={t('field.asnNumber')} value={routing.asn ? `AS${routing.asn}` : ''} />
              <Row label={t('field.announcer')} value={routing.holder} mono={false} />
              <Row label={t('field.observed')} value={routing.observed?.count ? routing.observed.count : ''} />
              <Row label={t('field.authorization')} value={authorization} />
              <Row label={t('field.registration')} value={routing.irr?.total || ''} />
            </dl>

            {origins.length ? (
              <div className="mt-3">
                <Label>{t('field.origins')}</Label>
                <ul className="mt-1">
                  {origins.map((origin) => (
                    <li key={origin.asn} className="flex items-baseline gap-2 border-b border-line/40 py-1.5 font-mono text-body last:border-0">
                      <span className="w-20 shrink-0">{origin.asn}</span>
                      <span className="min-w-0 flex-1 truncate text-muted">{origin.name}</span>
                      <span className="shrink-0 tabular-nums text-muted">{origin.observations}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {irr.length ? (
              <div className="mt-3">
                <Label>{t('field.irr')}</Label>
                <ul className="mt-1">
                  {irr.map((row) => (
                    <li key={`${row.source}-${row.origin}`} className="flex items-baseline gap-2 border-b border-line/40 py-1.5 font-mono text-body last:border-0">
                      <span className="w-20 shrink-0">{row.source}</span>
                      <span className="min-w-0 flex-1 truncate text-muted">{row.origin}</span>
                      <span className="shrink-0 tabular-nums text-muted">{row.modified.slice(0, 10)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </Body>
    </Panel>
  );
}