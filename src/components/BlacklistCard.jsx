import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Label, Panel, Skeleton } from './ui.jsx';

export default function BlacklistCard({ blacklists }) {
  const t = useT();
  if (!blacklists) {
    return (
      <Panel>
        <Head group={t('blacklist.group')} title={t('blacklist.title')} />
        <Body>
          <Skeleton lines={6} />
        </Body>
      </Panel>
    );
  }

  if (!blacklists.supported) {
    return (
      <Panel>
        <Head group={t('blacklist.group')} title={t('blacklist.title')} aside={<Chip>{t('common.notSupported')}</Chip>} />
        <Body>
          <Empty text={t('blacklist.v6')} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head
        group={t('blacklist.group')}
        title={t('blacklist.title')}
        aside={
          <>
            <Chip
              tone={
                blacklists.listed.length
                  ? 'danger'
                  : blacklists.failed === blacklists.zones.length
                    ? 'muted'
                    : blacklists.failed
                      ? 'warn'
                      : 'ok'
              }
            >
              {blacklists.listed.length
                ? t('blacklist.listed', { count: blacklists.listed.length })
                : blacklists.failed === blacklists.zones.length
                  ? t('blacklist.queryFailed')
                  : blacklists.failed
                    ? t('blacklist.partialFailed', { count: blacklists.failed })
                    : t('blacklist.clean')}
            </Chip>
            <span className="font-mono text-label uppercase text-muted">{blacklists.ms}ms</span>
          </>
        }
      />
      <Body>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {blacklists.zones.map((zone) => (
            <li key={zone.id} className="flex items-baseline gap-2 border-b border-line/40 py-1 last:border-0">
              <span className={`h-1 w-1 shrink-0 ${zone.listed ? 'bg-danger' : zone.error ? 'bg-muted' : 'bg-ok'}`} />
              <span className="truncate text-body text-ink/85">{zone.label}</span>
              <span className="ml-auto shrink-0 font-mono text-label uppercase text-muted">
                {zone.listed ? zone.codes.join(' ') : zone.error ? t('blacklist.queryFailed') : t('blacklist.cleanItem')}
              </span>
            </li>
          ))}
        </ul>
        <Label className="mt-2">{t('blacklist.note')}</Label>
      </Body>
    </Panel>
  );
}