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

  if (!lists.entries.length) {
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
          {lists.entries.map((entry) => (
            <Row
              key={entry.id}
              label={entry.label}
              tone={entry.error ? 'muted' : entry.hit ? 'danger' : undefined}
              value={entry.error ? t('common.fail') : entry.hit ? entry.code : t('lists.listed.no')}
            />
          ))}
          <Row
            label={t('lists.asnLabel')}
            tone={asndrop === true ? 'danger' : undefined}
            value={asndrop === true ? t('lists.listed.yes') : asndrop === false ? t('lists.listed.no') : t('common.fail')}
          />
        </dl>
      </Body>
    </Panel>
  );
}
