import { useT } from '../lib/lang.jsx';
import { useState } from 'react';
import { diffSnapshots } from '../lib/store.js';
import { Body, Chip, Empty, Head, Panel } from './ui.jsx';

export default function HistoryPanel({ snapshots, onSave, onRemove, canSave }) {
  const t = useT();
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');

  const left = snapshots.find((item) => item.id === leftId);
  const right = snapshots.find((item) => item.id === rightId);
  const diff = left && right ? diffSnapshots(left, right) : [];

  const remove = (id) => {
    if (leftId === id) setLeftId('');
    if (rightId === id) setRightId('');
    onRemove(id);
  };

  const pick = (id, side) => {
    const active = side === 'A' ? leftId === id : rightId === id;
    return (
      <button
        type="button"
        onClick={() => (side === 'A' ? setLeftId(id) : setRightId(id))}
        aria-pressed={active}
        className={`border px-1.5 py-0.5 font-mono text-label uppercase transition-colors ${
          active ? 'border-accent text-accent' : 'border-line text-muted hover:text-ink'
        }`}
      >
        {side}
      </button>
    );
  };

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <div>
        <Panel>
          <Head
            group={t('history.group')}
            title={t('history.snapshots')}
            aside={
              <button
                type="button"
                onClick={onSave}
                disabled={!canSave}
                className="border border-accent bg-accent px-2 py-1 font-mono text-label uppercase text-canvas transition-colors hover:bg-accent/85 disabled:opacity-40"
              >
                {t('history.save')}
              </button>
            }
          />
          <Body>
            {snapshots.length ? (
              <ul>
                {snapshots.map((item) => (
                  <li key={item.id} className="flex items-center gap-1.5 border-b border-line/50 py-1.5 last:border-0">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-body">{item.facts?.ip || item.label || '--'}</span>
                      <span className="block font-mono text-label uppercase text-muted">
                        {new Date(item.at).toLocaleString(undefined, { hour12: false })} · {item.facts?.score || '--'}
                      </span>
                    </span>
                    {pick(item.id, 'A')}
                    {pick(item.id, 'B')}
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="border border-line px-1.5 py-0.5 font-mono text-label uppercase text-muted transition-colors hover:border-danger/60 hover:text-danger"
                    >
                      {t('history.remove')}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty text={t('history.emptySnapshots')} />
            )}
          </Body>
        </Panel>
      </div>

      <div className="lg:col-span-2">
        <Panel>
          <Head
            group={t('history.group')}
            title={t('history.diff')}
            aside={left && right ? <Chip tone={diff.some((row) => row.changed) ? 'warn' : 'muted'}>{t('history.changes', { count: diff.filter((row) => row.changed).length })}</Chip> : null}
          />
          <Body>
            {left && right ? (
              <ul>
                {diff.map((row) => (
                  <li key={row.key} className="grid grid-cols-[5rem_1fr_1fr] items-baseline gap-2 border-b border-line/50 py-1.5 last:border-0">
                    <span className="font-mono text-label uppercase text-muted">{t(`history.field.${row.labelKey}`)}</span>
                    <span className={`break-all font-mono text-body ${row.changed ? 'text-muted line-through' : 'text-muted'}`}>{row.left}</span>
                    <span className={`break-all font-mono text-body ${row.changed ? 'text-accent' : 'text-muted'}`}>{row.right}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty text={t('history.emptyDiff')} />
            )}
          </Body>
        </Panel>
      </div>
    </div>
  );
}