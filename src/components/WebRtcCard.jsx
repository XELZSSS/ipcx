import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Row, Skeleton } from './ui.jsx';

const KIND = {
  public: { labelKey: 'webrtc.kindPublic', tone: 'danger' },
  lan: { labelKey: 'webrtc.kindLan', tone: 'warn' },
  mdns: { labelKey: 'webrtc.kindMdns', tone: 'muted' },
};

export default function WebRtcCard({ webrtc }) {
  const t = useT();
  if (!webrtc) {
    return (
      <Panel>
        <Head group={t('webrtc.group')} title={t('webrtc.title')} />
        <Body>
          <Skeleton lines={3} />
        </Body>
      </Panel>
    );
  }

  const verdict = webrtc.unsupported
    ? { text: t('webrtc.unsupported'), tone: 'muted' }
    : webrtc.leak
      ? { text: t('webrtc.leak'), tone: 'danger' }
      : { text: t('webrtc.clean'), tone: 'ok' };
  const publicCount = webrtc.entries.filter((entry) => entry.kind === 'public').length;

  return (
    <Panel>
      <Head group={t('webrtc.group')} title={t('webrtc.title')} aside={<Chip tone={verdict.tone}>{verdict.text}</Chip>} />
      <Body>
        <dl className="grid gap-x-8 md:grid-cols-3">
          <Row label={t('field.iceCandidates')} value={t('common.count', { value: webrtc.entries.length })} />
          <Row label={t('field.publicCandidates')} value={t('common.count', { value: publicCount })} tone={publicCount ? 'warn' : 'muted'} />
          <Row label={t('field.stun')} value="stun.cloudflare.com:3478" mono={false} />
        </dl>
        {webrtc.entries.length ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {webrtc.entries.map((entry) => (
              <Chip key={entry.ip} tone={KIND[entry.kind].tone}>
                {entry.ip} · {t(KIND[entry.kind].labelKey)}
              </Chip>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-meta text-muted">{webrtc.unsupported ? t('webrtc.noApi') : t('webrtc.noCandidate')}</p>
        )}
      </Body>
    </Panel>
  );
}