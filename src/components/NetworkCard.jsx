import { useT } from '../lib/lang.jsx';
import { Body, Chip, Head, Panel, Row, Skeleton } from './ui.jsx';

export default function NetworkCard({ network }) {
  const t = useT();

  if (!network) {
    return (
      <Panel>
        <Head group={t('network.group')} title={t('network.props')} />
        <Body>
          <Skeleton lines={4} />
        </Body>
      </Panel>
    );
  }

  if (network.error) {
    return (
      <Panel>
        <Head group={t('network.group')} title={t('network.props')} aside={<Chip>{t('common.fail')}</Chip>} />
        <Body>
          <Skeleton lines={1} />
        </Body>
      </Panel>
    );
  }

  const riskTone = network.risk == null ? undefined : network.risk >= 67 ? 'danger' : network.risk >= 34 ? 'warn' : 'ok';

  return (
    <Panel>
      <Head group={t('network.group')} title={t('network.props')} />
      <Body>
        <dl>
          <Row label={t('network.anonymous')} tone={network.anonymous ? 'warn' : 'ok'} value={network.anonymous ? t('signal.hit') : t('signal.clean')} />
          <Row label={t('network.compromised')} tone={network.compromised ? 'danger' : 'ok'} value={network.compromised ? t('signal.hit') : t('signal.clean')} />
          <Row label={t('network.risk')} tone={riskTone} value={network.risk ?? ''} />
          <Row label={t('network.operator')} value={network.operator} />
          <Row label={t('network.confidence')} value={network.confidence != null ? `${network.confidence}%` : ''} />
        </dl>
      </Body>
    </Panel>
  );
}
