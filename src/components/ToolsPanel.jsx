import { useT } from '../lib/lang.jsx';
import { useState } from 'react';
import { isValidIp, regionName } from '../../shared/format.js';
import { fetchRisk } from '../lib/api.js';
import { analyzeSubnet } from '../lib/subnet.js';
import { download } from '../lib/report.js';
import { Body, Chip, Head, Label, Panel, Row } from './ui.jsx';

const COLUMNS = ['tools.colIp', 'tools.colPlace', 'tools.colAsn', 'tools.colOrg', 'tools.colRisk', 'tools.colFlags'];
const SAMPLES = ['8.8.8.0/24', '1.1.1.0/24', '2001:4860::/32', '192.168.1.0/24', '10.0.0.0/8'];

const flagsOf = (row, t) =>
  [row.vpn && t('flag.vpn'), row.proxy && t('flag.proxy'), row.tor && t('flag.tor'), row.datacenter && t('flag.datacenter'), row.mobile && t('flag.mobile')].filter(Boolean).join(' / ');

function toCsv(rows, t) {
  const lines = ['ip,country_code,country,city,asn,org,risk,flags'];
  rows
    .filter((row) => !row.error)
    .forEach((row) =>
      lines.push(
        [row.ip, row.countryCode || '', row.country || '', row.city || '', row.asn || '', `"${row.org || ''}"`, row.score ?? '', flagsOf(row, t)].join(','),
      ),
    );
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
    const queue = [...list];
    const worker = async () => {
      while (queue.length) {
        const ip = queue.shift();
        const data = await fetchRisk(ip).catch((error) => ({ error: error.message }));
        setRows((current) => current.map((row) => (row.ip === ip ? { ip, ...data } : row)));
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    setBusy(false);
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
              <span className="font-mono text-label uppercase text-muted">
                {rows.length ? `${rows.filter((row) => !row.pending && !row.error).length}/${rows.length}` : t('tools.batchLimit')}
              </span>
              {rows.length ? (
                <button
                  type="button"
                  onClick={() => download('ipcx-batch.csv', toCsv(rows, t), 'text/csv;charset=utf-8')}
                  className="border border-line px-2 py-1 font-mono text-label uppercase text-muted transition-colors hover:border-accent/60 hover:text-accent"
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
            className="w-full resize-y border border-line bg-canvas px-2.5 py-2 font-mono text-meta leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent/70"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={run}
              disabled={busy}
              className="inline-flex h-8 items-center border border-accent bg-accent px-3 font-mono text-meta text-canvas transition-colors hover:bg-accent/85 disabled:opacity-40"
            >
              {busy ? t('tools.running') : t('tools.run')}
            </button>
            <Label>{t('tools.batchNote')}</Label>
          </div>

          {rows.length ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse font-mono text-meta">
                <thead>
                  <tr className="border-b border-line text-left font-mono text-label uppercase text-muted">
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
                      <td className="py-1.5 pr-3 tabular-nums">{row.ip}</td>
                      <td className="py-1.5 pr-3 text-muted">
                        {row.pending ? t('tools.running') : row.error ? t('tools.batchFailed') : [regionName(row.countryCode) || row.country, row.city].filter(Boolean).join(' · ') || '--'}
                      </td>
                      <td className="py-1.5 pr-3 text-muted">{row.asn || '--'}</td>
                      <td className="max-w-[12rem] truncate py-1.5 pr-3 text-muted">{row.org || '--'}</td>
                      <td className={`py-1.5 pr-3 tabular-nums ${row.score >= 86 ? 'text-danger' : row.score >= 31 ? 'text-warn' : 'text-muted'}`}>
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
              className="h-8 min-w-[16rem] flex-1 border border-line bg-canvas px-2.5 font-mono text-meta outline-none transition-colors placeholder:text-muted/60 focus:border-accent/70"
            />
            <div className="flex flex-wrap items-center gap-1">
              {SAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setSubnet(sample)}
                  className="border border-line px-1.5 py-1 font-mono text-label uppercase text-muted transition-colors hover:border-accent/60 hover:text-accent"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {!subnet ? (
            <p className="mt-2.5 text-meta leading-relaxed text-muted">
              {t('tools.subnetHint')}
            </p>
          ) : subnetResult?.error ? (
            <p className="mt-2.5 text-meta text-warn">{t(`subnet.error.${subnetResult.error}`)}</p>
          ) : (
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
          )}
        </Body>
      </Panel>
    </div>
  );
}