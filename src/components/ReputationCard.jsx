import { useT } from '../lib/lang.jsx';
import { Body, Head, Panel, Row, Skeleton } from './ui.jsx';

export default function ReputationCard({ tor, sfs }) {
  const t = useT();

  if (!tor && !sfs) {
    return (
      <Panel>
        <Head group={t('reputation.group')} title={t('reputation.title')} />
        <Body>
          <Skeleton lines={3} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head group={t('reputation.group')} title={t('reputation.title')} />
      <Body>
        <dl>
          <Row
            label={t('reputation.tor')}
            tone={!tor || tor.error ? 'muted' : tor.state === 'exit' ? 'danger' : 'ok'}
            value={!tor || tor.error ? t('common.fail') : tor.state === 'exit' ? t('signal.hit') : t('signal.clean')}
          />
          <Row
            label={t('reputation.sfs')}
            tone={!sfs || sfs.error ? 'muted' : sfs.appears ? 'danger' : 'ok'}
            value={!sfs || sfs.error ? t('common.fail') : sfs.appears ? `${sfs.frequency}×` : t('signal.clean')}
          />
          <Row label={t('field.lastSeen')} value={sfs?.lastSeen} />
        </dl>
      </Body>
    </Panel>
  );
}