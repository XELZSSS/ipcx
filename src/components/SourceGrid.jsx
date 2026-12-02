import { useT } from '../lib/lang.jsx';
import { Body, Head, Panel, Skeleton } from './ui.jsx';

const GRID = 'grid grid-cols-[1fr_1.1fr_1.6fr_0.8fr_3rem] gap-2';

export default function SourceGrid({ sources, onCopy }) {
  const t = useT();

  if (!sources) {
    return (
      <Panel>
        <Head group={t('sources.group')} title={t('sources.title')} />
        <Body>
          <Skeleton lines={3} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head group={t('sources.group')} title={t('sources.title')} />
      <Body>
        <div className={`${GRID} hidden border-b border-line pb-1 text-label font-medium uppercase tracking-wider text-muted sm:grid`}>
          <span>{t('sources.colSource')}</span>
          <span>{t('sources.colIp')}</span>
          <span>{t('sources.colPlace')}</span>
          <span>{t('sources.colAsn')}</span>
          <span className="text-right">{t('sources.colMs')}</span>
        </div>
        <ul>
          {sources.map((row) => (
            <li
              key={row.id}
              className="grid grid-cols-1 gap-1 border-b border-line/40 py-2 text-body last:border-0 sm:grid-cols-[1fr_1.1fr_1.6fr_0.8fr_3rem] sm:gap-2"
            >
              <span className="flex items-center gap-1.5">
                <span className={`h-1 w-1 shrink-0 ${row.error ? 'bg-danger' : 'bg-ok'}`} />
                {row.label}
              </span>
              <span>
                {row.error ? (
                  <span className="text-danger">{t('common.fail')}</span>
                ) : (
                  <button type="button" onClick={() => onCopy(row.ip)} className="truncate text-left text-ink transition-colors hover:text-accent">
                    {row.ip || '--'}
                  </button>
                )}
              </span>
              <span className="truncate text-muted">
                {[row.countryName, row.region, row.city].filter(Boolean).join(' ') || '--'}
              </span>
              <span className="text-muted">{row.asn || '--'}</span>
              <span className="text-right tabular-nums text-muted">{row.ms != null ? `${row.ms}ms` : '--'}</span>
            </li>
          ))}
        </ul>
      </Body>
    </Panel>
  );
}