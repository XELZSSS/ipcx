import { useT } from '../lib/lang.jsx';
import { regionName, uniqueValues } from '../../shared/format.js';
import { Body, Chip, Head, Panel, Skeleton } from './ui.jsx';

export default function SourceGrid({ sources, onCopy }) {
  const t = useT();
  if (!sources) {
    return (
      <Panel>
        <Head group={t('sources.group')} title={t('sources.title')} />
        <Body>
          <Skeleton lines={5} />
        </Body>
      </Panel>
    );
  }

  const working = sources.filter((row) => !row.error);
  const exits = uniqueValues(working.map((row) => row.ip));
  const countries = uniqueValues(working.map((row) => row.countryCode && row.countryCode.toUpperCase()));
  const asns = uniqueValues(working.map((row) => row.asn));

  const badge = (count, okText, badKey) => ({
    text: count <= 1 ? okText : t(badKey, { count }),
    tone: count <= 1 ? 'ok' : 'warn',
  });

  const exitBadge = badge(exits.length, t('sources.sameIp'), 'sources.diffIp');
  const countryBadge = badge(countries.length, t('sources.sameCountry'), 'sources.diffCountry');
  const asnBadge = badge(asns.length, t('sources.sameAsn'), 'sources.diffAsn');

  return (
    <Panel>
      <Head
        group={t('sources.group')}
        title={t('sources.title')}
        aside={<span className="font-mono text-label uppercase text-muted">{t('sources.available', { a: working.length, b: sources.length })}</span>}
      />
      <Body>
        <div className="hidden grid-cols-[1fr_1.1fr_1.6fr_0.8fr_3rem] gap-2 border-b border-line pb-1 font-mono text-label uppercase text-muted sm:grid">
          <span>{t('sources.colSource')}</span>
          <span>{t('sources.colIp')}</span>
          <span>{t('sources.colPlace')}</span>
          <span>{t('sources.colAsn')}</span>
          <span className="text-right">{t('sources.colMs')}</span>
        </div>
        <ul>
          {sources.map((row) => {
            const place = [row.countryName || regionName(row.countryCode), row.region, row.city].filter(Boolean).join(' · ');
            return (
              <li
                key={row.id}
                className="grid grid-cols-1 gap-x-2 border-b border-line/40 py-1.5 font-mono text-body last:border-0 sm:grid-cols-[1fr_1.1fr_1.6fr_0.8fr_3rem] sm:items-baseline"
              >
                <span className="flex items-center gap-1.5">
                  <span className={`h-1 w-1 shrink-0 ${row.error ? 'bg-danger' : 'bg-ok'}`} />
                  <span className="truncate">{row.label}</span>
                </span>
                <span className="truncate">
                  {row.error ? (
                    <span className="text-danger">{row.error}</span>
                  ) : (
                    <button type="button" onClick={() => onCopy(row.ip)} className="truncate text-left transition-colors hover:text-accent" title={t('common.clickToCopy')}>
                      {row.ip}
                    </button>
                  )}
                </span>
                <span className="truncate text-muted">{place || '--'}</span>
                <span className="text-muted">{row.asn || '--'}</span>
                <span className="text-right text-muted">{row.ms}ms</span>
              </li>
            );
          })}
        </ul>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          <Chip tone={exitBadge.tone}>{exitBadge.text}</Chip>
          <Chip tone={countryBadge.tone}>{countryBadge.text}</Chip>
          <Chip tone={asnBadge.tone}>{asnBadge.text}</Chip>
          {countries.length > 1 ? <span className="font-mono text-label uppercase text-muted">{countries.join(' / ')}</span> : null}
        </div>
      </Body>
    </Panel>
  );
}