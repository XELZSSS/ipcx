import { summarize } from '../lib/signals.js';
import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Skeleton, TONE_BAR, TONE_DOT, TONE_TEXT } from './ui.jsx';

const scoreTone = (score) => (score >= 90 ? 'ok' : score >= 55 ? 'warn' : 'danger');

const GROUPS = [
  { key: 'identity', ids: ['exit', 'country', 'asn', 'hosting', 'reserved'] },
  { key: 'routing', ids: ['rpki', 'registry'] },
  { key: 'dns', ids: ['dns', 'fcrdns'] },
  { key: 'threat', ids: ['tor', 'blacklist', 'sfs', 'ipquery', 'ffraud'] },
  { key: 'local', ids: ['egress', 'webrtc'] },
];

export default function SignalBoard({ signals, score }) {
  const t = useT();

  if (!signals.length) {
    return (
      <Panel>
        <Head group={t('board.group')} title={t('board.title')} />
        <Body>
          <Skeleton lines={8} />
        </Body>
      </Panel>
    );
  }

  const summary = summarize(signals);
  const tone = scoreTone(score.score);
  const byId = new Map(signals.map((signal) => [signal.id, signal]));

  return (
    <Panel>
      <Head
        group={t('board.group')}
        title={t('board.title')}
        aside={
          <>
            <Chip tone={tone === 'ok' ? 'ok' : tone === 'warn' ? 'warn' : 'danger'}>
              {t('board.grade', { grade: score.grade })}
            </Chip>
            <span className="font-mono text-label uppercase text-muted">
              {t('board.pass', { a: summary.ok, b: summary.total })}
            </span>
          </>
        }
      />
      <Body>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="flex items-baseline gap-2">
            <span className={`font-mono text-display tabular-nums leading-none ${TONE_TEXT[tone]}`}>{score.score}</span>
            <span className="font-mono text-label uppercase text-muted">{t('board.scoreUnit')}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <Chip tone={summary.danger ? 'danger' : 'muted'}>{t('board.hit', { count: summary.danger })}</Chip>
            <Chip tone={summary.warn ? 'warn' : 'muted'}>{t('board.watch', { count: summary.warn })}</Chip>
            <Chip tone={summary.ok ? 'ok' : 'muted'}>{t('board.passed', { count: summary.ok })}</Chip>
            <Chip>{t('board.pending', { count: summary.muted })}</Chip>
          </div>
        </div>

        <div className="mt-2.5 flex gap-[2px]">
          {signals.map((signal) => (
            <span key={signal.id} className={`h-1.5 flex-1 ${TONE_BAR[signal.tone]}`} title={`${signal.title} · ${signal.verdict}`} />
          ))}
        </div>

        <p className="mt-2 font-mono text-label leading-relaxed text-muted">
          {score.penalties.length ? t('board.deduction') : t('board.noDeduction')}
          {score.penalties.map((item) => (
            <span key={item.id} className={`ml-1 ${TONE_TEXT[item.tone]}`}>
              {item.title} -{item.deduction}
            </span>
          ))}
        </p>

        <div className="mt-4 space-y-3">
          {GROUPS.map((group) => {
            const rows = group.ids.map((id) => byId.get(id)).filter(Boolean);
            if (!rows.length) return null;
            return (
              <div key={group.key}>
                <div className="flex items-baseline gap-2 border-b border-line pb-1">
                  <span className="font-mono text-label uppercase text-ink/70">{t(`signal.group.${group.key}`)}</span>
                  <span className="ml-auto font-mono text-label uppercase text-muted">
                    {t('board.groupPass', { a: rows.filter((row) => row.tone === 'ok').length, b: rows.length })}
                  </span>
                </div>
                <ul>
                  {rows.map((signal) => (
                    <li key={signal.id} className="border-b border-line/40 py-1.5 last:border-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-1.5 text-body">
                          <span className={`h-1 w-1 shrink-0 ${TONE_DOT[signal.tone]}`} />
                          <span className="truncate">{signal.title}</span>
                        </span>
                        <span className={`shrink-0 font-mono text-meta ${TONE_TEXT[signal.tone]}`}>{signal.verdict}</span>
                      </div>
                      <p className="mt-0.5 pl-2.5 text-meta leading-relaxed text-muted">{signal.detail}</p>
                      <p className="mt-0.5 pl-2.5 font-mono text-label uppercase text-muted/60">{signal.source}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Body>
    </Panel>
  );
}