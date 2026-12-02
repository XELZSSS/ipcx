import { useT } from '../lib/lang.jsx';
import { useState } from 'react';
import { isValidIp, regionName } from '../../shared/format.js';
import { fetchRisk } from '../lib/api.js';
import { analyzeSubnet } from '../lib/subnet.js';
import { download } from '../lib/report.js';
import { Body, Chip, Head, Panel, Row } from './ui.jsx';

const COLUMNS = ['tools.colIp', 'tools.colPlace', 'tools.colAsn', 'tools.colOrg', 'tools.colNetwork', 'tools.colRisk', 'tools.colFlags'];
const SAMPLES = ['8.8.8.0/24', '1.1.1.0/24', '2001:4860::/32', '192.168.1.0/24', '10.0.0.0/8'];

const flagsOf = (row, t) => (row.flags || []).map((flag) => t(`flag.${flag}`)).join(' / ');

const CSV_HEADER = 'ip,country,city,asn,org,network,score,flags';

function toCsv(rows, t) {
  const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [CSV_HEADER];
  rows
    .filter((row) => !row.error && !row.pending)
    .forEach((row) => {
      lines.push(
        [cell(row.ip), cell(row.countryCode), cell(row.city), cell(row.asn), cell(row.org), cell(row.network), cell(row.score), cell(flagsOf(row, t))].join(','),
      );
    });
  return lines.join('\n');
}

export default function ToolsPanel() {
  const t = useT();
  const [input, setInput] = useState('');
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [subnet, setSubnet] = useState('');

  const run = async () => {
    const list = [...new Set(input.split(/[\s,;]+/).map((value) => value.trim()).filter(isValidIp))].slice(0, 40);
    if (!list.length) {
      setRows([]);
      return;
    }
    setBusy(true);
    setRows(list.map((ip) => ({ ip, pending: true })));
    let index = 0;
    const worker = async () => {
      while (index < list.length) {
        const current = index;
        index += 1;
        const ip = list[current];
        const data = await fetchRisk(ip).catch((error) => ({ error: error.message }));
        setRows((previous) => previous.map((row, at) => (at === current ? { ip, ...data } : row)));
      }
    };
    try {
      await Promise.all([worker(), worker(), worker(), worker()]);
    } finally {
      setBusy(false);
    }
  };

  const subnetResult = analyzeSubnet(subnet);

  return (
    <div className="space-y-3">
      <Panel>
        <Head
          group={t('tools.group')}
          title={t('tools.batch')}
          aside={
            <>
              <span className="text-label font-medium uppercase tracking-wider text-muted">
                {rows.length ? `${rows.filter((row) => !row.pending && !row.error).length}/${rows.length}` : t('tools.batchLimit')}
              </span>
              {rows.length ? (
                <button
                  type="button"
                  onClick={() => download('ipcx-batch.csv', toCsv(rows, t), 'text/csv;charset=utf-8')}
                  className="border border-line px-2 py-1 text-label font-medium text-muted transition-colors hover:border-accent/60 hover:text-accent"
                >
                  {t('tools.exportCsv')}
                </button>
              ) : null}
            </>
          }
        />
        <Body>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={4}
            spellCheck={false}
            placeholder={t('tools.sqlHint')}
            className="w-full resize-y border border-line bg-canvas px-2.5 py-2 font-mono text-body leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent/70"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={run}
              disabled={busy}
              className="inline-flex h-9 items-center border border-accent bg-accent px-3 text-label font-medium text-canvas transition-colors hover:bg-accent/85 disabled:opacity-40"
            >
              {busy ? t('tools.running') : t('tools.run')}
            </button>
          </div>
          {rows.length ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[42rem] border-collapse font-mono text-body">
                <thead>
                  <tr className="border-b border-line text-left text-label font-medium uppercase tracking-wider text-muted">
                    {COLUMNS.map((column) => (
                      <th key={column} className="py-1.5 pr-3 font-normal">
                        {t(column)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.ip} className="border-b border-line/40">
                      <td className="py-1.5 pr-3 tabular-nums text-ink">{row.ip}</td>
                      <td className="py-1.5 pr-3 text-muted">
                        {row.pending ? t('tools.running') : row.error ? t('tools.batchFailed') : [regionName(row.countryCode) || row.country, row.city].filter(Boolean).join(' · ') || '--'}
                      </td>
                      <td className="py-1.5 pr-3 text-ink/80">{row.asn || '--'}</td>
                      <td className="max-w-[12rem] truncate py-1.5 pr-3 text-muted">{row.org || '--'}</td>
                      <td className="py-1.5 pr-3 text-muted">{row.pending ? '--' : row.network ? t(`signal.type.${row.network}`) : '--'}</td>
                      <td className={`py-1.5 pr-3 tabular-nums ${row.score <= 54 ? 'text-danger' : row.score <= 74 ? 'text-warn' : 'text-ink/80'}`}>
                        {row.pending ? '--' : row.score ?? '--'}
                      </td>
                      <td className="py-1.5 text-muted">{row.pending ? '' : flagsOf(row, t) || '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </Body>
      </Panel>

      <Panel>
        <Head group={t('tools.group')} title={t('tools.subnet')} aside={<Chip>{t('tools.subnetChip')}</Chip>} />
        <Body>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={subnet}
              onChange={(event) => setSubnet(event.target.value)}
              spellCheck={false}
              placeholder={t('tools.subnetPlaceholder')}
              className="h-9 min-w-[16rem] flex-1 border border-line bg-canvas px-2.5 font-mono text-body outline-none transition-colors placeholder:text-muted/60 focus:border-accent/70"
            />
            <div className="flex flex-wrap items-center gap-1">
              {SAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setSubnet(sample)}
              className="border border-line px-1.5 py-1 text-label font-medium text-muted transition-colors hover:border-accent/60 hover:text-accent"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {subnet && subnetResult?.error ? (
            <p className="mt-2.5 text-body text-warn">{t(`subnet.error.${subnetResult.error}`)}</p>
          ) : subnetResult ? (
            <dl className="mt-2.5 grid gap-x-8 md:grid-cols-2">
              <Row label={t('field.version')} value={subnetResult.version} />
              <Row label={t('field.networkAddress')} value={subnetResult.cidr} />
              <Row label={t('field.mask')} value={subnetResult.mask} />
              <Row label={t('field.firstHost')} value={subnetResult.first} />
              <Row label={t('field.lastHost')} value={subnetResult.last} />
              <Row label={t('field.broadcast')} value={subnetResult.broadcast} />
              <Row label={t('field.size')} value={t('subnet.size', { count: subnetResult.size.toLocaleString('en-US') })} />
              <Row label={t('field.hex')} value={subnetResult.hex} />
            </dl>
          ) : null}
        </Body>
      </Panel>
    </div>
  );
}