import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Label, Panel, Row, Skeleton } from './ui.jsx';
import TopologyCard from './TopologyCard.jsx';

export default function AsnCard({ profile }) {
  const t = useT();
  if (!profile) {
    return (
      <Panel>
        <Head group={t('asn.group')} title={t('asn.title')} />
        <Body>
          <Skeleton lines={7} />
        </Body>
      </Panel>
    );
  }

  if (profile.error) {
    return (
      <Panel>
        <Head group={t('asn.group')} title={t('asn.title')} />
        <Body>
          <Empty text={`${t('asn.failed')} · ${profile.error}`} tone="warn" />
        </Body>
      </Panel>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Panel>
          <Head
            group={t('asn.group')}
            title={t('asn.title')}
            aside={
              <>
                <Chip tone="accent">{profile.asn}</Chip>
                <Chip tone={profile.announced ? 'muted' : 'warn'}>{profile.announced ? t('asn.announced') : t('asn.notAnnounced')}</Chip>
                {profile.asndrop ? <Chip tone="danger">{t('lists.asnLabel')} · {t('lists.listed.yes')}</Chip> : null}
                <span className="font-mono text-label tabular-nums text-muted">{profile.ms}ms</span>
              </>
            }
          />
          <Body>
            <p className="break-all text-subhead leading-tight">{profile.holder || t('asn.unnamed')}</p>
            <dl className="mt-3 grid gap-x-8 md:grid-cols-2">
              <Row label={t('field.announcedPrefixes')} value={(profile.prefixes || []).length} />
              <Row label={t('field.neighbours')} value={Object.values(profile.neighbours?.counts || {}).reduce((total, value) => total + value, 0)} />
              <Row label={t('field.rir')} value={String(profile.registry || '').toUpperCase()} />
              <Row label={t('field.country')} value={profile.country} mono={false} />
            </dl>
            {(profile.prefixes || []).length ? (
              <div className="mt-3">
                <Label>{t('asn.prefixes')}</Label>
                <div className="mt-1 flex flex-wrap gap-1">
                  {(profile.prefixes || []).slice(0, 24).map((prefix) => (
                    <Chip key={prefix}>{prefix}</Chip>
                  ))}
                  {(profile.prefixes || []).length > 24 ? (
                    <span className="font-mono text-meta text-muted">+{profile.prefixes.length - 24}</span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </Body>
        </Panel>
      </div>
      <TopologyCard neighbours={profile.neighbours} asn={profile.asn} />
    </div>
  );
}
