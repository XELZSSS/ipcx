import { useEffect, useRef, useState } from 'react';
import { useT } from '../lib/lang.jsx';
import { runSplit, getCachedSplit } from '../lib/split.js';
import { Body, Chip, Empty, Head, Label, Panel, Skeleton } from './ui.jsx';

const latencyText = (ms) => (ms < 150 ? 'text-ok' : ms < 400 ? 'text-warn' : 'text-danger');

export default function SplitPanel() {
  const t = useT();
  const mounted = useRef(true);
  const busy = useRef(false);
  const [state, setState] = useState(() => {
    const cached = getCachedSplit();
    return cached ? { running: false, failed: false, data: cached } : { running: true, failed: false, data: null };
  });

  const run = async (force = false) => {
    if (busy.current) return;
    busy.current = true;
    setState({ running: true, failed: false, data: null });
    const data = await runSplit(force).catch(() => null);
    busy.current = false;
    if (!mounted.current) return;
    const result = data || getCachedSplit();
    setState({ running: false, failed: !result, data: result });
  };

  useEffect(() => {
    mounted.current = true;
    if (!state.data) run();
    return () => {
      mounted.current = false;
    };
  }, []);

  if (state.running) {
    return (
      <Panel>
        <Head group={t('split.group')} title={t('split.title')} />
        <Body>
          <Skeleton lines={6} />
        </Body>
      </Panel>
    );
  }

  if (!state.data) {
    return (
      <Panel>
        <Head group={t('split.group')} title={t('split.title')} aside={<Chip tone="muted">{t('common.fail')}</Chip>} />
        <Body>
          <Empty text={t('split.failed')} tone="warn" />
          <button
            type="button"
            onClick={() => run(true)}
            className="mt-2 border border-line px-2 py-1 text-label font-medium text-muted transition-colors hover:border-accent/60 hover:text-accent"
          >
            {t('split.run')}
          </button>
        </Body>
      </Panel>
    );
  }

  const { sites, ok, total } = state.data;
  const groups = [
    { key: 'cn', title: t('split.cn'), items: sites.filter((site) => site.region === 'cn') },
    { key: 'intl', title: t('split.intl'), items: sites.filter((site) => site.region !== 'cn') },
  ];

  return (
    <Panel>
      <Head
        group={t('split.group')}
        title={t('split.title')}
        aside={
          <>
            <span className="text-label font-medium uppercase tracking-wider tabular-nums text-muted">
              {t('split.reach')} {ok}/{total}
            </span>
            <button
              type="button"
              onClick={() => run(true)}
              className="border border-line px-2 py-1 text-label font-medium text-muted transition-colors hover:border-accent/60 hover:text-accent"
            >
              {t('split.run')}
            </button>
          </>
        }
      />
      <Body>
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) =>
            group.items.length ? (
              <div key={group.key}>
                <Label className="mb-1.5">{group.title}</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {group.items.map((item) => (
                    <div key={item.id} className={`border px-2 py-1.5 ${item.ok ? 'border-line' : 'border-danger/30'}`}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="min-w-0 truncate text-body" title={item.label}>{item.label}</span>
                        <span className={`shrink-0 font-mono text-meta tabular-nums ${item.ok ? latencyText(item.ms) : 'text-danger'}`}>
                          {item.ok ? `${item.ms}ms` : t('common.fail')}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-meta text-muted" title={item.ip || ''}>{item.ip || '--'}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </div>
      </Body>
    </Panel>
  );
}
