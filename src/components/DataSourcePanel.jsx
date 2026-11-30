import { useT } from '../lib/lang.jsx';
import { SOURCE_ROWS } from '../../shared/config.js';
import { Body, Chip, Head, Panel } from './ui.jsx';

const LAYERS = [...new Set(SOURCE_ROWS.map((row) => row.layer))];

export default function DataSourcePanel() {
  const t = useT();
  return (
    <div className="space-y-3">
      {LAYERS.map((layer) => {
        const rows = SOURCE_ROWS.filter((row) => row.layer === layer);
        return (
          <Panel key={layer}>
            <Head group={t('sourcesPanel.group')} title={t(`layer.${layer}`)} aside={<span className="font-mono text-label uppercase text-muted">{t('sourcesPanel.items', { count: rows.length })}</span>} />
            <Body>
              <ul>
                {rows.map((row) => (
                  <li key={row.name} className="border-b border-line/40 py-2 last:border-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-data">{t(`source.${row.name}`)}</span>
                      <Chip>{t(`layer.${row.layer}`)}</Chip>
                      <span className="min-w-0 flex-1 break-all text-right font-mono text-meta text-accent">{row.endpoint}</span>
                    </div>
                    <p className="mt-0.5 text-meta leading-relaxed text-muted">{t(`source.${row.name}Detail`)}</p>
                  </li>
                ))}
              </ul>
            </Body>
          </Panel>
        );
      })}
    </div>
  );
}