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

  const torValue = !tor || tor.error ? t('common.fail') : tor.state === 'exit' ? t('signal.yes') : t('signal.no');
  const sfsValue = !sfs || sfs.error ? t('common.fail') : sfs.appears ? t('signal.yes') : t('signal.no');

  return (
    <Panel>
      <Head group={t('reputation.group')} title={t('reputation.title')} />
      <Body>
        <dl>
          <Row label={t('reputation.tor')} tone={!tor || tor.error ? 'muted' : tor.state === 'exit' ? 'danger' : undefined} value={torValue} />
          <Row label={t('reputation.sfs')} tone={!sfs || sfs.error ? 'muted' : sfs.appears ? 'danger' : undefined} value={sfsValue} />
          <Row label={t('reputation.sfsFrequency')} value={sfs?.appears ? `${sfs.frequency}×` : '--'} />
          <Row label={t('field.lastSeen')} value={sfs?.lastSeen} />
        </dl>
      </Body>
    </Panel>
  );
}
