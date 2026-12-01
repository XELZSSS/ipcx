import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Row, Skeleton } from './ui.jsx';

import { RCODE } from '../lib/rcode.js';

export default function DnsCompareCard({ dnsCross }) {
  const t = useT();

  if (!dnsCross) {
    return (
      <Panel>
        <Head group={t('dns.group')} title={t('dns.title')} />
        <Body>
          <Skeleton lines={3} />
        </Body>
      </Panel>
    );
  }

  const conflict = (dnsCross.names || []).length > 1;
  const tone = conflict ? 'warn' : dnsCross.target ? 'ok' : 'muted';

  return (
    <Panel>
      <Head
        group={t('dns.group')}
        title={t('dns.title')}
        aside={
          <Chip tone={tone}>
            {conflict ? t('signal.diff') : dnsCross.target ? t('signal.same') : t('signal.pending')}
          </Chip>
        }
      />
      <Body>
        <p className="break-all font-mono text-body text-muted">{dnsCross.name}</p>
        <ul className="mt-2">
          {(dnsCross.resolvers || []).map((resolver) => (
            <li key={resolver.id} className="flex items-baseline gap-2 border-b border-line/40 py-2 font-mono text-body last:border-0">
              <span className={`h-1 w-1 shrink-0 ${resolver.error || resolver.status === 3 ? 'bg-muted' : 'bg-ok'}`} />
              <span className="w-20 shrink-0 text-muted">{resolver.label}</span>
              <span className="min-w-0 flex-1 truncate">
                {resolver.answers.length ? resolver.answers.join(' ') : RCODE[resolver.status] || '--'}
              </span>
              <span className="w-11 shrink-0 text-right tabular-nums text-muted">{resolver.ms}ms</span>
            </li>
          ))}
        </ul>
        <dl className="mt-2">
          <Row
            label={t('field.forward')}
            tone={!dnsCross.target ? 'muted' : dnsCross.forward?.confirmed ? 'ok' : 'warn'}
            value={
              !dnsCross.target
                ? '--'
                : dnsCross.forward?.confirmed
                  ? t('signal.same')
                  : t('signal.diff')
            }
          />
        </dl>
      </Body>
    </Panel>
  );
}