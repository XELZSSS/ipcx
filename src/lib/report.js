import { formatStamp } from '../../shared/format.js';

export function toMarkdown({ identity, signals, score, report, t }) {
  const tone = { ok: t('report.toneOk'), warn: t('report.toneWarn'), danger: t('report.toneDanger'), muted: t('report.toneMuted') };
  const lines = [];
  lines.push(`# ${t('report.title')} · ${identity.ip || identity.domain || '--'}`);
  lines.push('');
  lines.push(`- ${t('report.generated')}: ${formatStamp(new Date().toISOString())}`);
  if (identity.domain) lines.push(`- ${t('report.domain')}: ${identity.domain}`);
  lines.push(`- ${t('report.score')}: ${score.score} / 100 (${score.grade})`);
  lines.push(`- ${t('report.location')}: ${[identity.country, identity.region, identity.city].filter(Boolean).join(' · ') || '--'}`);
  lines.push(`- ${t('report.asnOrg')}: ${[identity.asn, identity.org].filter(Boolean).join(' · ') || '--'}`);
  lines.push(`- ${t('report.rir')}: ${[identity.rir, identity.networkName].filter(Boolean).join(' · ') || '--'}`);
  lines.push(`- ${t('report.prefix')}: ${identity.prefix || '--'}`);
  if (report.domainInfo) {
    lines.push(`- ${t('report.resolved')}: ${[...report.domainInfo.v4, ...report.domainInfo.v6].join(' / ') || '--'}`);
  }
  lines.push('');
  lines.push(`## ${t('report.signals')}`);
  lines.push('');
  lines.push(`| ${t('report.colSignal')} | ${t('report.colVerdict')} | ${t('report.colConclusion')} |`);
  lines.push('| --- | --- | --- |');
  signals.forEach((signal) => {
    lines.push(`| ${signal.title} | ${tone[signal.tone] || signal.tone} | ${signal.verdict.replace(/\|/g, '/')} |`);
  });
  lines.push('');
  if (score.penalties.length) {
    lines.push(`## ${t('report.deductions')}`);
    lines.push('');
    score.penalties.forEach((item) => lines.push(`- ${item.title}: ${item.verdict} (-${item.deduction})`));
    lines.push('');
  }
  if (report.blacklists?.supported) {
    lines.push(`## ${t('report.dnsbl')}`);
    lines.push('');
    report.blacklists.zones.forEach((zone) =>
      lines.push(`- ${zone.label}: ${zone.error ? t('common.fail') : zone.listed ? `${zone.codes.join(', ')}` : t('blacklist.cleanItem')}`),
    );
    lines.push('');
  }
  if (report.global?.probes?.length) {
    lines.push(`## ${t('report.global')}`);
    lines.push('');
    report.global.probes.forEach((probe) =>
      lines.push(`- ${probe.country} ${probe.city} (${probe.network}): ${probe.avg != null ? `${probe.avg.toFixed(1)}ms` : t('report.unreachable')}`),
    );
    lines.push('');
  }
  return lines.join('\n');
}

export function toJson({ identity, signals, score, report }) {
  return JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      identity,
      score,
      signals,
      data: {
        sources: report.sources,
        registry: report.registry,
        routing: report.routing,
        routingHistory: report.history,
        abuse: report.abuse,
        neighbours: report.neighbours,
        dns: report.dns,
        dnsCross: report.dnsCross,
        blacklists: report.blacklists,
        tor: report.tor,
        ipquery: report.ipquery,
        ffraud: report.ffraud,
        sfs: report.sfs,
        webrtc: report.webrtc,
        egress: report.egress,
        global: report.global,
        domain: report.domainInfo,
      },
    },
    null,
    2,
  );
}

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}