import { useEffect, useRef, useState } from 'react';
import { ACCENTS, DEFAULT_ACCENT } from '../lib/theme.js';
import { LOCALES } from '../lib/i18n.js';
import { useT } from '../lib/lang.jsx';
import { GithubIcon, SearchIcon, SunIcon, MoonIcon } from './icons.jsx';
export default function TopBar({
  query,
  onQueryChange,
  onSubmit,
  scanning,
  theme,
  onToggleTheme,
  onExport,
  onHelp,
  canExport,
  accent,
  onAccentChange,
  locale,
  onLocaleChange,
}) {
  const t = useT();
  const field = useRef(null);
  const [palette, setPalette] = useState(false);
  const [langMenu, setLangMenu] = useState(false);
  const current = accent || DEFAULT_ACCENT;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === '/' && document.activeElement !== field.current) {
        event.preventDefault();
        field.current.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!palette && !langMenu) return;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setPalette(false);
      setLangMenu(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [palette, langMenu]);

  const action =
    'inline-flex h-8 items-center justify-center border border-line px-2 font-mono text-label uppercase text-muted transition-colors hover:border-ink/40 hover:text-ink disabled:opacity-40';

  return (
    <header className="shrink-0 border-b border-line bg-canvas pr-[var(--scrollbar,0px)]">
      <div className="mx-auto flex max-w-shell flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 md:px-8">
        <span className="font-mono text-title font-semibold tracking-[0.18em]">IPCX</span>

        <form onSubmit={onSubmit} className="order-3 flex w-full min-w-0 items-center gap-1.5 sm:order-none sm:w-auto sm:flex-1">
          <div className="flex h-9 min-w-0 flex-1 items-center gap-2 border border-line bg-panel px-2.5 transition-colors focus-within:border-accent/70">
            <SearchIcon className="h-3.5 w-3.5 shrink-0 text-muted" />
            <input
              ref={field}
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t('topbar.placeholder')}
              spellCheck={false}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent font-mono text-data outline-none placeholder:text-muted/60"
            />
            <kbd className="hidden font-mono text-label text-muted sm:block">/</kbd>
          </div>
          <button
            type="submit"
            disabled={scanning}
            className="inline-flex h-9 shrink-0 items-center justify-center border border-accent bg-accent px-3 font-mono text-meta text-canvas transition-colors hover:bg-accent/85 disabled:opacity-40"
          >
            {scanning ? t('topbar.searching') : t('topbar.search')}
          </button>
        </form>

        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => onExport('md')} disabled={!canExport} className={action} title={t('topbar.exportMd')}>
            MD
          </button>
          <button type="button" onClick={() => onExport('json')} disabled={!canExport} className={action} title={t('topbar.exportJson')}>
            JSON
          </button>
          <button type="button" onClick={onHelp} className={action} aria-label={t('topbar.shortcuts')} title={t('topbar.shortcuts')}>
            ?
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLangMenu((value) => !value);
                setPalette(false);
              }}
              aria-label={t('locale.title')}
              aria-expanded={langMenu}
              title={t('locale.title')}
              className="inline-flex h-8 items-center justify-center border border-line px-2 font-mono text-label uppercase text-muted transition-colors hover:border-ink/40 hover:text-ink"
            >
              {locale.toUpperCase()}
            </button>
            {langMenu ? (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={() => setLangMenu(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="absolute right-0 top-full z-20 mt-1 w-32 border border-line bg-panel py-1">
                  {LOCALES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onLocaleChange(item.id);
                        setLangMenu(false);
                      }}
                      className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-canvas ${
                        item.id === locale ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      <span className="text-body">{item.label}</span>
                      {item.id === locale ? (
                        <span className="ml-auto font-mono text-label uppercase text-accent">{t('accent.current')}</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setPalette((value) => !value);
                setLangMenu(false);
              }}
              aria-label={t('accent.title')}
              aria-expanded={palette}
              title={t('accent.title')}
              className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:border-ink/40 hover:text-ink"
            >
              <span className="h-2.5 w-2.5" style={{ backgroundColor: 'rgb(var(--c-accent))' }} />
            </button>
            {palette ? (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={() => setPalette(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="absolute right-0 top-full z-20 mt-1 w-40 border border-line bg-panel py-1">
                  {ACCENTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onAccentChange(item.id);
                        setPalette(false);
                      }}
                      className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-canvas ${
                        item.id === current ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      <span
                        className="h-3 w-3 shrink-0 border border-line"
                        style={{ backgroundColor: `rgb(${theme === 'dark' ? item.dark : item.light})` }}
                      />
                      <span className="text-body">{t(`accent.${item.id}`)}</span>
                      {item.id === current ? (
                        <span className="ml-auto font-mono text-label uppercase text-accent">{t('accent.current')}</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t('theme.toggle')}
            title={t('theme.toggle')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            {theme === 'dark' ? <SunIcon className="h-3.5 w-3.5" /> : <MoonIcon className="h-3.5 w-3.5" />}
          </button>
          <a
            href="https://github.com/XELZSSS/ipcx"
            target="_blank"
            rel="noreferrer"
            aria-label={t('topbar.github')}
            title={t('topbar.github')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            <GithubIcon />
          </a>
        </div>
      </div>
    </header>
  );
}