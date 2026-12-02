import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Skeleton } from './ui.jsx';

const KIND = { public: 'danger', lan: 'warn', mdns: 'muted' };
const toneOf = (entry) => (entry.own ? 'ok' : KIND[entry.kind]);

export default function WebRtcCard({ webrtc }) {
  const t = useT();

  if (!webrtc) {
    return (
      <Panel>
        <Head group={t('webrtc.group')} title={t('webrtc.title')} />
        <Body>
          <Skeleton lines={2} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head
        group={t('webrtc.group')}
        title={t('webrtc.title')}
        aside={
          <Chip tone={webrtc.unsupported ? 'muted' : webrtc.leak ? 'danger' : 'ok'}>
            {webrtc.unsupported ? t('common.notSupported') : webrtc.leak ? t('signal.hit') : t('signal.clean')}
          </Chip>
        }
      />
      <Body>
        {(webrtc.entries || []).length ? (
          <div className="flex flex-wrap gap-1">
            {webrtc.entries.map((entry) => (
              <Chip key={entry.ip} tone={toneOf(entry)}>
                {entry.ip}
              </Chip>
            ))}
          </div>
        ) : (
          <p className="text-label font-medium uppercase tracking-wider text-muted">--</p>
        )}
      </Body>
    </Panel>
  );
}
