import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Panel, Row, Skeleton } from './ui.jsx';

const RCODE = { 0: 'NOERROR', 1: 'FORMERR', 2: 'SERVFAIL', 3: 'NXDOMAIN', 5: 'REFUSED' };

export default function ResolveCard({ dns, onCopy }) {
  const t = useT();
  if (!dns) {
    return (
      <Panel>
        <Head group={t('resolve.group')} title={t('resolve.title')} />
        <Body>
          <Skeleton lines={5} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head
        group={t('resolve.group')}
        title={t('resolve.title')}
        aside={
          <>
            <Chip tone={dns.error ? 'warn' : dns.answers.length ? 'ok' : 'muted'}>
              {dns.error ? t('common.fail') : dns.answers.length ? t('resolve.records', { count: dns.answers.length }) : t('resolve.noRecord')}
            </Chip>
            {dns.ms ? <span className="font-mono text-label uppercase text-muted">{dns.ms}ms</span> : null}
          </>
        }
      />
      <Body>
        {dns.error ? (
          <Empty text={`${t('resolve.failed')} · ${dns.error}`} tone="warn" />
        ) : (
          <>
            <p className="break-all font-mono text-meta leading-relaxed text-muted">{dns.name}</p>
            <ul className="mt-2 space-y-1">
              {dns.answers.length ? (
                dns.answers.map((answer) => (
                  <li key={answer}>
                    <button
                      type="button"
                      onClick={() => onCopy(answer)}
                      className="block w-full break-all border border-line px-2 py-1.5 text-left font-mono text-data transition-colors hover:border-accent/50 hover:text-accent"
                      title={t('common.clickToCopy')}
                    >
                      {answer}
                    </button>
                  </li>
                ))
              ) : (
                <li className="text-body text-muted">{t('resolve.empty')}</li>
              )}
            </ul>
            <dl className="mt-3">
              <Row label={t('field.responseCode')} value={RCODE[dns.status] || `RCODE ${dns.status}`} />
              <Row label={t('field.channel')} value={`DoH · ${dns.resolver || '--'}`} />
            </dl>
          </>
        )}
      </Body>
    </Panel>
  );
}