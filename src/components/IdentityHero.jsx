import { useEffect, useState } from 'react';
import { flagOf, formatOffset, formatTime, regionName } from '../../shared/format.js';
import { useT } from '../lib/lang.jsx';
import { Chip, CopyButton } from './ui.jsx';

export default function IdentityHero({ identity, onCopy }) {
  const t = useT();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!identity.timezone) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [identity.timezone]);

  const place = [identity.country || regionName(identity.countryCode), identity.region, identity.city].filter(Boolean).join(' · ');
  const clock = [formatTime(identity.timezone, now), formatOffset(identity.timezone)].filter(Boolean).join(' ');

  return (
    <section className="border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-4 py-2.5 md:px-5">
        <span className="text-label font-medium uppercase tracking-wider text-muted">{t('identity.group')}</span>
        <span className="h-3 w-px bg-line" />
        <Chip tone="accent">{identity.version || 'IP'}</Chip>
        {identity.domain ? <Chip tone="accent">{identity.domain}</Chip> : null}
        {identity.timezone ? (
          <span className="ml-auto flex items-center gap-2 whitespace-nowrap text-label font-medium uppercase tracking-wider text-muted">
            <span className="tabular-nums">{clock}</span>
            <span className="h-3 w-px bg-line" />
            <span>{identity.timezone}</span>
          </span>
        ) : null}
      </div>

      <div className="px-4 py-4 md:px-5 md:py-5">
        <div className="flex items-start gap-3">
          <h1
            className={`min-w-0 break-all font-mono text-headline font-semibold leading-none sm:text-display ${
              identity.ip ? '' : 'text-muted/40'
            }`}
          >
            {identity.ip || '——'}
          </h1>
          {identity.ip ? <CopyButton value={identity.ip} onCopy={onCopy} className="mt-1 shrink-0" /> : null}
        </div>

        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-data">
          <span className="text-base leading-none">{identity.countryCode ? flagOf(identity.countryCode) : '·'}</span>
          <span className="text-ink/85">{place || t('identity.unknownPlace')}</span>
          {identity.countryCode ? <span className="font-mono text-meta text-muted">{identity.countryCode}</span> : null}
          {identity.hostname ? <span className="truncate font-mono text-meta text-muted">· {identity.hostname}</span> : null}
        </p>
      </div>
    </section>
  );
}
