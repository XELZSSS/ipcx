import { useT } from '../lib/lang.jsx';
import { Body, Chip, Empty, Head, Panel, Row, Skeleton } from './ui.jsx';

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
        <Head group={t('network.group')} title={t('network.props')} aside={<Chip tone="muted">{t('common.fail')}</Chip>} />
        <Body>
          <Empty text={network.error} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head group={t('network.group')} title={t('network.props')} />
      <Body>
        <dl>
          <Row label={t('signal.network.title')} value={t(`signal.type.${network.type}`)} />
          <Row label={t('network.operator')} value={network.operator} />
          <Row label={t('network.hostname')} value={network.hostname} />
          <Row label={t('network.anonymous')} tone={network.anonymous ? 'warn' : undefined} value={network.anonymous ? t('signal.yes') : t('signal.no')} />
          <Row label={t('network.mobile')} tone={network.mobile ? 'warn' : undefined} value={network.mobile ? t('signal.yes') : t('signal.no')} />
        </dl>
      </Body>
    </Panel>
  );
}
