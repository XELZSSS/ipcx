import { useT } from '../lib/lang.jsx';
import { LATENCY_GROUPS } from '../../shared/config.js';
import { latencyTone } from '../../shared/format.js';
import { Body, Head, Panel, TONE_TEXT } from './ui.jsx';

const groupAverage = (group, latency) => {
  const done = group.targets.map((target) => latency[target.id]).filter((state) => state && state.state === 'done');
  if (!done.length) return null;
  return Math.round(done.reduce((sum, state) => sum + state.ms, 0) / done.length);
};

export default function LatencyTape({ latency, onTest }) {
  const t = useT();
  const measured = LATENCY_GROUPS.flatMap((group) => group.targets.map((target) => ({ target, state: latency[target.id] }))).filter(
    (row) => row.state && row.state.state === 'done',
  );
  const fastest = measured.length ? measured.reduce((best, row) => (row.state.ms < best.state.ms ? row : best)) : null;
  const slowest = measured.length ? measured.reduce((worst, row) => (row.state.ms > worst.state.ms ? row : worst)) : null;
  const total = LATENCY_GROUPS.reduce((sum, group) => sum + group.targets.length, 0);

  return (
    <Panel>
      <Head
        group={t('latency.group')}
        title={t('latency.title')}
        aside={
          <span className="font-mono text-label uppercase text-muted">
            {t('latency.measured', { a: measured.length, b: total })}
          </span>
        }
      />
      <Body>
        <div className="grid gap-x-6 gap-y-2 md:grid-cols-2">
          {LATENCY_GROUPS.map((group) => {
            const average = groupAverage(group, latency);
            return (
              <div key={group.id}>
                <div className="flex items-baseline gap-2 border-b border-line pb-1">
                  <span className="font-mono text-label uppercase text-ink/70">{t(group.labelKey)}</span>
                  <span className={`ml-auto font-mono text-meta tabular-nums ${average == null ? 'text-muted' : TONE_TEXT[latencyTone(average)]}`}>
                    {average == null ? t('latency.pending') : `${average}ms`}
                  </span>
                </div>
                <ul>
                  {group.targets.map((target) => {
                    const state = latency[target.id] || { state: 'idle' };
                    const tone = state.state === 'done' ? latencyTone(state.ms) : state.state === 'fail' ? 'danger' : 'muted';
                    const width = state.state === 'done' ? Math.min(100, Math.max(3, Math.round((state.ms / 800) * 100))) : 0;
                    return (
                      <li key={target.id}>
                        <button
                          type="button"
                          onClick={() => onTest(target)}
                          title={`${target.host} · ${t('common.clickToRetest')}`}
                          className="w-full border-b border-line/30 py-1 text-left last:border-0"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate font-mono text-body text-ink/85">{t(target.brandKey || target.label)}</span>
                            <span className={`shrink-0 font-mono text-meta tabular-nums ${TONE_TEXT[tone]}`}>
                              {state.state === 'done'
                                ? `${state.ms}ms`
                                : state.state === 'fail'
                                  ? t('latency.unreachable')
                                  : state.state === 'testing'
                                    ? t('common.testing')
                                    : '--'}
                            </span>
                          </div>
                          <div className="mt-0.5 h-[2px] w-full bg-line/40">
                            <div
                              className={`h-[2px] ${
                                tone === 'ok' ? 'bg-ok/70' : tone === 'warn' ? 'bg-warn/70' : tone === 'danger' ? 'bg-danger/70' : 'bg-transparent'
                              }`}
                              style={{ width: `${width}%` }}
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        {fastest ? (
          <p className="mt-2 border-t border-line/40 pt-1.5 font-mono text-label uppercase text-muted">
            {t('latency.summary', { fast: t(fastest.target.brandKey || fastest.target.label), fastMs: fastest.state.ms, slow: t(slowest.target.brandKey || slowest.target.label), slowMs: slowest.state.ms })}
          </p>
        ) : null}
      </Body>
    </Panel>
  );
}