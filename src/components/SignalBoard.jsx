import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Skeleton, TONE_BAR, TONE_DOT, TONE_TEXT } from './ui.jsx';

const GRADE_TONE = { A: 'ok', B: 'warn', C: 'warn', D: 'danger', F: 'danger' };

const GROUPS = [
  { key: 'identity', ids: ['kind', 'reserved', 'country', 'asn'] },
  { key: 'routing', ids: ['rpki', 'asndrop', 'registry'] },
  { key: 'dns', ids: ['dns', 'fcrdns'] },
  { key: 'threat', ids: ['tor', 'lists', 'sfs', 'network'] },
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

  const tone = GRADE_TONE[score.grade] || 'warn';
  const byId = new Map(signals.map((signal) => [signal.id, signal]));

  return (
    <Panel>
      <Head
        group={t('board.group')}
        title={t('board.title')}
        aside={
          <>
            <span className={`font-mono text-headline leading-none tabular-nums ${TONE_TEXT[tone]}`}>{score.score}</span>
            <Chip tone={tone === 'ok' ? 'ok' : tone === 'warn' ? 'warn' : 'danger'}>{score.grade}</Chip>
          </>
        }
      />
      <Body>
        <div className="flex gap-[2px]">
          {signals
            .filter((signal) => !signal.local)
            .map((signal) => (
              <span key={signal.id} className={`h-2 flex-1 ${TONE_BAR[signal.tone]}`} />
            ))}
        </div>

        <div className="mt-3 space-y-2.5">
          {GROUPS.map((group) => {
            const rows = group.ids.map((id) => byId.get(id)).filter(Boolean);
            if (!rows.length) return null;
            return (
              <div key={group.key}>
                <p className="border-b border-line pb-1 text-label font-medium uppercase tracking-wider text-muted">{t(`signal.group.${group.key}`)}</p>
                <ul>
                  {rows.map((signal) => (
                    <li key={signal.id} className="flex items-baseline justify-between gap-3 border-b border-line/40 py-1.5 last:border-0">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className={`h-1 w-1 shrink-0 ${TONE_DOT[signal.tone]}`} />
                        <span className="truncate text-body">{signal.title}</span>
                        {signal.local ? <span className="shrink-0 text-label uppercase tracking-wider text-muted">{t('board.localOnly')}</span> : null}
                        {signal.reason ? <span className="truncate text-label text-muted">{t(`kind.reason.${signal.reason}`)}</span> : null}
                      </span>
                      <span className="flex shrink-0 items-baseline gap-2">
                        <span className={`text-body font-medium ${TONE_TEXT[signal.tone]}`}>{signal.verdict}</span>
                        <span className={`w-8 text-right font-mono text-label tabular-nums ${signal.local ? 'text-muted' : signal.delta < 0 ? 'text-danger' : signal.delta > 0 ? 'text-ok' : 'text-muted'}`}>
                          {signal.local || signal.delta === 0 ? '0' : signal.delta > 0 ? `+${signal.delta}` : signal.delta}
                        </span>
                      </span>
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
