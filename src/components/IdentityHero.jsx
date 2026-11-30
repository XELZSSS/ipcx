import { useEffect, useState } from 'react';
import { flagOf, formatOffset, formatTime, mapTiles, regionName } from '../../shared/format.js';
import { useT } from '../lib/lang.jsx';
import { Chip, CopyButton, Row, Stat } from './ui.jsx';

export default function IdentityHero({ identity, onCopy }) {
  const t = useT();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const place = [identity.country || regionName(identity.countryCode), identity.region, identity.city].filter(Boolean).join(' · ');
  const map = mapTiles(identity.coords);

  return (
    <section className="border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-4 py-2.5 md:px-5">
        <span className="font-mono text-label uppercase text-muted">{t('identity.group')}</span>
        <span className="h-3 w-px bg-line" />
        <Chip tone="accent">{identity.version || 'IP'}</Chip>
        {identity.anycast ? <Chip>anycast</Chip> : null}
        {identity.rir ? <Chip>{identity.rir}</Chip> : null}
        {identity.domain ? <Chip tone="accent">{identity.domain}</Chip> : null}
        <span className="ml-auto font-mono text-label uppercase text-muted">
          {identity.timezone || t('identity.unknownTimezone')}
        </span>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 px-4 py-4 md:px-5 md:py-5">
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

          <div className="mt-4 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
            <Stat label={t('field.asn')} value={identity.asn} />
            <Stat label={t('field.network')} value={identity.networkName} mono={false} />
            <Stat label={t('field.range')} value={identity.range} />
            <Stat label={t('field.prefix')} value={identity.prefix} />
          </div>
        </div>

        <div className="min-w-0 border-t border-line px-4 py-4 md:border-l md:border-t-0 md:px-5 md:py-5">
          <dl>
            <Row label={t('field.holder')} value={identity.org} mono={false} />
            <Row label={t('field.bgpHolder')} value={identity.holder} mono={false} />
            <Row label={t('field.localTime')} value={[formatTime(identity.timezone, now), formatOffset(identity.timezone)].filter(Boolean).join(' ')} />
            <Row label={t('field.coords')} value={identity.coords} copy={onCopy} />
          </dl>
        </div>
      </div>

      {map ? (
        <figure className="relative overflow-hidden border-t border-line bg-canvas" style={{ aspectRatio: `${map.tiles.length}` }}>
          <div className="flex h-full w-full">
            {map.tiles.map((src) => (
              <img key={src} src={src} alt="" className="h-full min-w-0 flex-1 object-cover dark:invert dark:hue-rotate-180" loading="lazy" />
            ))}
          </div>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-accent"
            style={{ left: map.left, top: map.top }}
          >
            <path d="M8 0v3.5M8 12.5V16M0 8h3.5M12.5 8H16" strokeWidth="3" style={{ stroke: 'rgb(var(--c-canvas))' }} />
            <path d="M8 0v3.5M8 12.5V16M0 8h3.5M12.5 8H16" stroke="currentColor" strokeWidth="1.5" />
            <rect x="6.25" y="6.25" width="3.5" height="3.5" fill="currentColor" />
          </svg>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-0 right-0 bg-canvas/85 px-1 py-0.5 font-mono text-label uppercase text-muted transition-colors hover:text-accent"
          >
            © OpenStreetMap
          </a>
        </figure>
      ) : null}
    </section>
  );
}