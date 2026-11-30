import { formatStamp } from '../../shared/format.js';
import { useT } from '../lib/lang.jsx';
import { errorText } from '../lib/i18n.js';
import { Body, Chip, Empty, Head, Label, Panel, Row, Skeleton } from './ui.jsx';

export default function RegistryCard({ registry, abuse, onCopy }) {
  const t = useT();
  if (!registry) {
    return (
      <Panel>
        <Head group={t('registry.group')} title={t('registry.title')} />
        <Body>
          <Skeleton lines={7} />
        </Body>
      </Panel>
    );
  }

  const contacts = [...new Set([...(registry.abuse || []), ...(abuse?.contacts || [])])];

  return (
    <Panel>
      <Head
        group={t('registry.group')}
        title={t('registry.title')}
        aside={
          <>
            {registry.handle ? <Chip>{registry.handle}</Chip> : null}
            {registry.ms ? <span className="font-mono text-label uppercase text-muted">{registry.ms}ms</span> : null}
          </>
        }
      />
      <Body>
        {registry.error ? (
          <Empty text={`${t('registry.fetchFailed')} · ${errorText(t, registry.error)}`} tone="warn" />
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-mono text-subhead leading-none">{registry.name || t('registry.unnamed')}</span>
              {registry.type ? <Chip>{registry.type}</Chip> : null}
              {registry.ipVersion ? <Chip>{registry.ipVersion}</Chip> : null}
              {registry.country ? <Chip>{registry.country}</Chip> : null}
            </div>

            <dl className="mt-3 grid gap-x-8 md:grid-cols-2">
              <Row label={t('field.rir')} value={registry.rir} />
              <Row label={t('field.range')} value={registry.range} copy={onCopy} />
              <Row label={t('field.network')} value={registry.name} />
              <Row label={t('field.registered')} value={formatStamp(registry.registered)} />
              <Row label={t('field.changed')} value={formatStamp(registry.changed)} />
              <Row label={t('field.status')} value={registry.status.join(' · ')} />
            </dl>

            {registry.holders.length ? (
              <div className="mt-3">
                <Label>{t('field.holders')}</Label>
                <p className="mt-1 text-body leading-relaxed text-muted">{registry.holders.slice(0, 5).join(' · ')}</p>
              </div>
            ) : null}

            {contacts.length ? (
              <div className="mt-3">
                <Label>{t('field.abuseContacts')} · {contacts.length}</Label>
                <ul className="mt-1 grid gap-1 sm:grid-cols-2">
                  {contacts.map((email) => (
                    <li key={email}>
                      <button
                        type="button"
                        onClick={() => onCopy(email)}
                        className="w-full truncate border border-line px-2 py-1 text-left font-mono text-meta text-accent transition-colors hover:border-accent/50"
                        title={t('common.clickToCopy')}
                      >
                        {email}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {registry.remark ? <p className="mt-3 border-l border-line pl-2 text-meta leading-relaxed text-muted">{registry.remark}</p> : null}
          </>
        )}
      </Body>
    </Panel>
  );
}