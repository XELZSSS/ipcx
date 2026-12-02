import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Skeleton, TONE_BAR, TONE_DOT, TONE_TEXT } from './ui.jsx';

const scoreTone = (score) => (score >= 90 ? 'ok' : score >= 55 ? 'warn' : 'danger');

const GROUPS = [
  { key: 'identity', ids: ['exit', 'country', 'asn', 'reserved'] },
  { key: 'routing', ids: ['rpki', 'asndrop', 'registry'] },
  { key: 'dns', ids: ['dns', 'fcrdns'] },
  { key: 'threat', ids: ['tor', 'network', 'lists', 'sfs'] },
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

  const tone = scoreTone(score.score);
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
          {signals.map((signal) => (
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
                      </span>
                      <span className={`shrink-0 text-body font-medium ${TONE_TEXT[signal.tone]}`}>{signal.verdict}</span>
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
