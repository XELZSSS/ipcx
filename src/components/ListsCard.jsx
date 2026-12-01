import { useT } from '../lib/lang.jsx';
import { Body, Empty, Head, Panel, Row, Skeleton } from './ui.jsx';

export default function ListsCard({ lists, asndrop }) {
  const t = useT();

  if (!lists) {
    return (
      <Panel>
        <Head group={t('lists.group')} title={t('lists.title')} />
        <Body>
          <Skeleton lines={3} />
        </Body>
      </Panel>
    );
  }

  if (!lists.supported) {
    return (
      <Panel>
        <Head group={t('lists.group')} title={t('lists.title')} />
        <Body>
          <Empty text={t('common.notSupported')} />
        </Body>
      </Panel>
    );
  }

  return (
    <Panel>
      <Head group={t('lists.group')} title={t('lists.title')} />
      <Body>
        <dl>
          {(lists.entries || []).map((entry) => (
            <Row
              key={entry.id}
              label={entry.label}
              tone={entry.error ? 'muted' : entry.hit ? 'danger' : 'ok'}
              value={entry.error ? t('common.fail') : entry.hit ? entry.code || t('signal.hit') : t('signal.clean')}
            />
          ))}
          <Row
            label={t('lists.asnLabel')}
            tone={asndrop === true ? 'danger' : asndrop === false ? 'ok' : undefined}
            value={asndrop === true ? t('signal.hit') : asndrop === false ? t('signal.clean') : t('common.fail')}
          />
        </dl>
      </Body>
    </Panel>
  );
}