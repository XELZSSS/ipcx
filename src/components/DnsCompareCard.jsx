import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Row, Skeleton } from './ui.jsx';

const RCODE = { 0: 'NOERROR', 1: 'FORMERR', 2: 'SERVFAIL', 3: 'NXDOMAIN', 5: 'REFUSED' };

export default function DnsCompareCard({ dnsCross }) {
  const t = useT();
  if (!dnsCross) {
    return (
      <Panel>
        <Head group={t('dns.group')} title={t('dns.title')} />
        <Body>
          <Skeleton lines={5} />
        </Body>
      </Panel>
    );
  }

  const conflict = dnsCross.names.length > 1;

  return (
    <Panel>
      <Head
        group={t('dns.group')}
        title={t('dns.title')}
        aside={
          <Chip tone={conflict ? 'warn' : dnsCross.target ? 'ok' : 'muted'}>
            {conflict ? t('dns.conflict', { count: dnsCross.names.length }) : dnsCross.target ? t('dns.consistent') : t('dns.noPtr')}
          </Chip>
        }
      />
      <Body>
        <p className="break-all font-mono text-meta leading-relaxed text-muted">{dnsCross.name}</p>

        <ul className="mt-2">
          {dnsCross.resolvers.map((resolver) => (
            <li key={resolver.id} className="flex items-baseline gap-2 border-b border-line/50 py-1.5 last:border-0">
              <span className={`h-1 w-1 shrink-0 ${resolver.error || resolver.status === 3 ? 'bg-muted' : 'bg-ok'}`} />
              <span className="w-20 shrink-0 font-mono text-label uppercase text-muted">{resolver.label}</span>
              <span className="min-w-0 flex-1 truncate font-mono text-body text-ink/85">
                {resolver.error ? (
                  <span className="text-warn">{resolver.error}</span>
                ) : resolver.answers.length ? (
                  resolver.answers.join(' · ')
                ) : (
                  <span className="text-muted">{RCODE[resolver.status] || `RCODE ${resolver.status}`}</span>
                )}
              </span>
              <span className="shrink-0 font-mono text-label tabular-nums text-muted">{resolver.ms}ms</span>
            </li>
          ))}
        </ul>

        <dl className="mt-3">
          <Row
            label={t('field.forward')}
            value={
              !dnsCross.target
                ? t('dns.noTarget')
                : dnsCross.forward.confirmed
                  ? t('dns.confirmed', { host: dnsCross.target, ips: dnsCross.forward.answers.join(', ') })
                  : t('dns.mismatch', { ips: dnsCross.forward.answers.join(', ') || t('common.none') })
            }
            tone={dnsCross.forward.confirmed ? 'ok' : dnsCross.target ? 'warn' : 'muted'}
          />
        </dl>
      </Body>
    </Panel>
  );
}