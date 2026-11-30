import { useT } from '../lib/lang.jsx';
import { formatDay } from '../../shared/format.js';
import { Body, Chip, Head, Label, Meter, Panel, Row, Skeleton, TONE_TEXT } from './ui.jsx';

const BANDS = { none: 'band.none', low: 'band.low', medium: 'band.medium', high: 'band.high', critical: 'band.critical' };

const level = (score) => (score >= 86 ? 'danger' : score >= 31 ? 'warn' : 'ok');

function Vendor({ label, ms, error, score, band, flags, rows }) {
  const t = useT();
  const tone = level(score);

  return (
    <div className="px-4 py-3 md:px-5">
      <div className="flex items-baseline gap-2">
        <span className="text-data font-medium">{label}</span>
        <span className="ml-auto font-mono text-label uppercase text-muted">{error ? t('common.unavailable') : `${ms}ms`}</span>
      </div>

      {error ? (
        <p className="mt-2 text-body leading-relaxed text-warn">
          {t('risk.vendorFailed', { label })} · {error}
        </p>
      ) : (
        <>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={`font-mono text-headline tabular-nums leading-none ${TONE_TEXT[tone]}`}>{score ?? '--'}</span>
            <span className="font-mono text-label uppercase text-muted">/100{band ? ` · ${t(band)}` : ''}</span>
          </div>
          <Meter value={score ?? 0} tone={tone} className="mt-2" />
          <div className="mt-2.5 flex flex-wrap items-center gap-1">
            {flags.length ? (
              flags.map((flag) => (
                <Chip key={flag} tone="warn">
                  {t(flag)}
                </Chip>
              ))
            ) : (
              <span className="font-mono text-label uppercase text-muted">{t('risk.noFlags')}</span>
            )}
          </div>
          {rows.length ? (
            <dl className="mt-2.5">
              {rows.map(([name, value]) => (
                <Row key={name} label={t(name)} value={value} />
              ))}
            </dl>
          ) : null}
        </>
      )}
    </div>
  );
}

export default function RiskCard({ ipquery, ffraud }) {
  const t = useT();
  if (!ipquery && !ffraud) {
    return (
      <Panel>
        <Head group={t('risk.group')} title={t('risk.title')} />
        <Body>
          <Skeleton lines={6} />
        </Body>
      </Panel>
    );
  }

  const queryFlags = ipquery?.error
    ? []
    : [ipquery?.vpn && 'flag.vpn', ipquery?.proxy && 'flag.proxy', ipquery?.tor && 'flag.tor', ipquery?.datacenter && 'flag.datacenter', ipquery?.mobile && 'flag.mobile'].filter(Boolean);

  const fraudFlags = ffraud?.error
    ? []
    : [
        ffraud?.vpn && 'flag.vpn',
        ffraud?.proxy && 'flag.proxy',
        ffraud?.tor && 'flag.tor',
        ffraud?.relay && 'flag.relay',
        ffraud?.hosting && 'flag.datacenter',
        ffraud?.residentialProxy && 'flag.residential',
        ffraud?.crawler && 'flag.crawler',
        ffraud?.abuser && 'flag.abuser',
        ffraud?.recentAbuse && 'flag.recentAbuse',
        ffraud?.shared && 'flag.shared',
        ffraud?.mobile && 'flag.mobile',
      ].filter(Boolean);

  const fraudRows = ffraud?.error
    ? []
    : [
        ['field.connectionType', ffraud?.connectionType],
        ['field.confidence', ffraud?.confidence],
        ['field.vpnProvider', ffraud?.vpnProvider || ffraud?.cloudProvider],
        ['field.subnetAbuse', ffraud?.subnetAbusers != null && ffraud?.subnetTotal != null ? t('common.ratio', { a: ffraud.subnetAbusers, b: ffraud.subnetTotal }) : ''],
        ['field.rdns', ffraud?.rdns],
        ['field.firstSeen', formatDay(ffraud?.firstSeen)],
        ['field.lastSeen', formatDay(ffraud?.lastSeen)],
        ['field.timesSeen', ffraud?.timesSeen != null ? String(ffraud.timesSeen) : ''],
        ['field.allocated', formatDay(ffraud?.allocated)],
        ['field.abuseContact', ffraud?.abuseContact],
      ].filter(([, value]) => value);

  return (
    <Panel>
      <Head
        group={t('risk.group')}
        title={t('risk.title')}
        aside={<Label>IPQuery · FFRaud</Label>}
      />
      <div className="grid gap-px bg-line md:grid-cols-2">
        <Vendor
          label="IPQuery"
          ms={ipquery?.ms}
          error={ipquery?.error}
          score={ipquery?.score}
          flags={queryFlags}
          rows={
            ipquery?.error
              ? []
              : [
                  ['field.asn', ipquery?.asn],
                  ['field.isp', ipquery?.isp],
                  ['field.org', ipquery?.org],
                  ['field.localTime', ipquery?.localtime ? String(ipquery.localtime).replace('T', ' ') : ''],
                  ['field.zip', ipquery?.zip],
                ].filter(([, value]) => value)
          }
        />
        <Vendor
          label="FFRaud"
          ms={ffraud?.ms}
          error={ffraud?.error}
          score={ffraud?.score}
          band={BANDS[ffraud?.band] || ''}
          flags={fraudFlags}
          rows={fraudRows}
        />
      </div>
    </Panel>
  );
}