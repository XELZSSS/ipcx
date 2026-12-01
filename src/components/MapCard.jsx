import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Panel } from './ui.jsx';

const STYLE_LIGHT = 'https://tiles.openfreemap.org/styles/positron';
const STYLE_DARK = 'https://tiles.openfreemap.org/styles/dark';

setWorkerUrl(workerUrl);

const SPRITE_ALIASES = { 'circle-11': 'circle_11' };
const BLANK_IMAGE = { width: 1, height: 1, data: new Uint8Array(4) };

const resolveImage = (instance, id) => {
  const alias = SPRITE_ALIASES[id];
  if (alias) {
    const image = instance.getImage(alias);
    if (image) instance.addImage(id, image.data);
    return;
  }
  if (!instance.hasImage(id)) instance.addImage(id, BLANK_IMAGE);
};

export default function MapCard({ identity, theme }) {
  const t = useT();
  const holder = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const [failed, setFailed] = useState(false);

  const [lat, lon] = (identity.coords || '').split(',').map((part) => part.trim());
  const valid = Boolean(lat) && Boolean(lon) && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lon)) <= 180;
  const place = [identity.country || identity.countryCode, identity.region, identity.city].filter(Boolean).join(' · ');

  useEffect(() => {
    if (!valid || !holder.current || map.current) return;
    const instance = new MapLibreMap({
      container: holder.current,
      style: theme === 'dark' ? STYLE_DARK : STYLE_LIGHT,
      center: [Number(lon), Number(lat)],
      zoom: 9,
      attributionControl: { compact: true },
    });
    instance.addControl(new NavigationControl({ showCompass: false }), 'top-right');
    instance.setMissingStyleImageResolver((id) => resolveImage(instance, id));
    instance.on('error', (event) => {
      if (event?.error?.status) setFailed(true);
    });
    marker.current = new Marker({ color: '#111827' }).setLngLat([Number(lon), Number(lat)]).addTo(instance);
    map.current = instance;
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(holder.current);
    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
      marker.current = null;
    };
  }, [valid]);

  useEffect(() => {
    if (!map.current || !valid) return;
    map.current.jumpTo({ center: [Number(lon), Number(lat)] });
    marker.current?.setLngLat([Number(lon), Number(lat)]);
  }, [lat, lon, valid]);

  useEffect(() => {
    if (!map.current) return;
    map.current.setStyle(theme === 'dark' ? STYLE_DARK : STYLE_LIGHT);
    map.current.setMissingStyleImageResolver((id) => resolveImage(map.current, id));
  }, [theme]);

  return (
    <Panel>
      <Head
        group={t('map.group')}
        title={t('map.title')}
        aside={identity.ip ? <Chip tone="accent">{identity.ip}</Chip> : null}
      />
      <Body>
        {valid ? (
          <div className="relative">
            <div ref={holder} className="h-80 w-full border border-line bg-canvas" />
            {failed ? (
              <p className="mt-2 font-mono text-label uppercase text-warn">{t('map.failed')}</p>
            ) : null}
          </div>
        ) : (
          <Empty text={t('map.empty')} />
        )}
        <div className="mt-2 flex items-center justify-between gap-2 font-mono text-label uppercase text-muted">
          <span className="min-w-0 truncate">{place || '--'}</span>
          <span className="shrink-0 tabular-nums">{valid ? `${lat}, ${lon}` : identity.coords || '--'}</span>
        </div>
      </Body>
    </Panel>
  );
}
