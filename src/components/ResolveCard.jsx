import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Panel, Row, Skeleton } from './ui.jsx';

import { RCODE } from '../lib/rcode.js';

export default function ResolveCard({ dns, onCopy }) {
  const t = useT();

  if (!dns) {
    return (
      <Panel>
        <Head group={t('resolve.group')} title={t('resolve.title')} />
        <Body>
          <Skeleton lines={3} />
        </Body>
      </Panel>
    );
  }

  const tone = dns.error ? 'muted' : dns.answers?.length ? 'ok' : 'warn';

  return (
    <Panel>
      <Head
        group={t('resolve.group')}
        title={t('resolve.title')}
        aside={
          <Chip tone={tone}>{dns.error ? t('common.fail') : (dns.answers || []).length}</Chip>
        }
      />
      <Body>
        {dns.error ? (
          <Empty text={t('common.fail')} />
        ) : (
          <>
            <p className="break-all font-mono text-body text-muted">{dns.name}</p>
            <ul className="mt-2 space-y-1">
              {(dns.answers || []).length ? (
                dns.answers.map((answer) => (
                  <li key={answer}>
                    <button
                      type="button"
                      onClick={() => onCopy(answer)}
                      className="w-full truncate border border-line px-2 py-1 text-left font-mono text-body text-accent transition-colors hover:border-accent/50"
                    >
                      {answer}
                    </button>
                  </li>
                ))
              ) : (
                <li className="font-mono text-body text-muted">--</li>
              )}
            </ul>
            <dl className="mt-2">
              <Row label={t('field.responseCode')} value={RCODE[dns.status] || `RCODE ${dns.status}`} />
            </dl>
          </>
        )}
      </Body>
    </Panel>
  );
}