import { useT } from '../lib/lang.jsx';
import { CopyIcon } from './icons.jsx';

export const TONE_TEXT = {
  ok: 'text-ok',
  warn: 'text-warn',
  danger: 'text-danger',
  muted: 'text-muted',
};

export const TONE_DOT = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  danger: 'bg-danger',
  muted: 'bg-muted',
};

export const TONE_BAR = {
  ok: 'bg-ok/70',
  warn: 'bg-warn/70',
  danger: 'bg-danger/70',
  muted: 'bg-muted/40',
};

const CHIP = {
  muted: 'border-line text-muted',
  accent: 'border-accent/40 bg-accent/5 text-accent',
  ok: 'border-ok/40 text-ok',
  warn: 'border-warn/40 text-warn',
  danger: 'border-danger/40 text-danger',
};

export const BODY = 'px-4 py-3 md:px-5 md:py-3.5';

export function Panel({ children, className = '' }) {
  return <section className={`flex h-full flex-col border border-line bg-panel ${className}`}>{children}</section>;
}
export function Head({ group, title, aside }) {
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-4 py-2.5 md:px-5">
      {group ? (
        <>
          <span className="font-mono text-label uppercase text-muted">{group}</span>
          <span className="h-3 w-px bg-line" />
        </>
      ) : null}
      <h2 className="text-title font-semibold leading-none">{title}</h2>
      {aside ? <div className="ml-auto flex flex-wrap items-center gap-1.5">{aside}</div> : null}
    </header>
  );
}

export function Body({ children, className = '' }) {
  return <div className={`${BODY} ${className}`}>{children}</div>;
}

export function Section({ index, title, note, children }) {
  return (
    <section>
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-label text-accent">{index}</span>
        <h3 className="text-subhead font-semibold leading-none">{title}</h3>
        {note ? <span className="ml-auto font-mono text-label uppercase text-muted">{note}</span> : null}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

export function Label({ children, className = '' }) {
  return <p className={`font-mono text-label uppercase text-muted ${className}`}>{children}</p>;
}

export function Chip({ children, tone = 'muted', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono text-label uppercase leading-none ${CHIP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Row({ label, value, mono = true, tone, copy }) {
  const t = useT();
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/50 py-1.5 last:border-0">
      <dt className="w-24 shrink-0 font-mono text-label uppercase text-muted">{label}</dt>
      <dd className={`min-w-0 flex-1 break-words text-right text-data ${mono ? 'font-mono tabular-nums' : ''} ${tone ? TONE_TEXT[tone] : ''}`}>
        {value || <span className="text-muted/50">--</span>}
        {copy ? (
          <button type="button" onClick={() => copy(value)} className="ml-2 inline-flex align-middle text-muted transition-colors hover:text-accent" aria-label={t('common.copy')}>
            <CopyIcon className="h-3 w-3" />
          </button>
        ) : null}
      </dd>
    </div>
  );
}

export function Meter({ value = 0, tone = 'ok', className = '' }) {
  return (
    <div className={`h-1 w-full bg-line/60 ${className}`}>
      <div className={`h-1 ${TONE_BAR[tone]}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Empty({ text, tone = 'muted' }) {
  return <p className={`border border-dashed border-line px-3 py-6 text-center text-body leading-relaxed ${TONE_TEXT[tone]}`}>{text}</p>;
}

export function Skeleton({ lines = 4 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, index) => (
        <div key={index} className="h-3 bg-line/50" />
      ))}
    </div>
  );
}

export function Stat({ label, value, sub, mono = true }) {
  return (
    <div className="bg-panel px-3 py-2.5">
      <div className="font-mono text-label uppercase text-muted">{label}</div>
      <div className={`mt-1 truncate text-headline leading-none ${mono ? 'font-mono tabular-nums' : ''}`} title={value}>
        {value || '--'}
      </div>
      {sub ? <div className="mt-1 truncate font-mono text-label text-muted/70">{sub}</div> : null}
    </div>
  );
}

export function CopyButton({ value, onCopy, className = '' }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={() => onCopy(value)}
      className={`inline-flex items-center gap-1.5 border border-line px-2 py-1 font-mono text-label uppercase text-muted transition-colors hover:border-accent/60 hover:text-accent ${className}`}
    >
      <CopyIcon className="h-3 w-3" />
      {t('common.copy')}
    </button>
  );
}