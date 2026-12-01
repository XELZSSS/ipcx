import { useT } from '../lib/lang.jsx';

export default function Tabs({ tabs, active, onChange }) {
  const t = useT();
  return (
    <nav className="mt-3 flex flex-wrap gap-px border border-line bg-line" aria-label={t('tabs.aria')}>
      {tabs.map((tab) => {
        const current = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-pressed={current}
            role="tab"
            aria-selected={current}
            className={`relative flex flex-1 items-center justify-center bg-panel px-3 py-2.5 transition-colors ${
              current ? 'text-accent' : 'text-muted hover:text-ink'
            }`}
          >
            <span className="text-data font-medium leading-none">{tab.label}</span>
            <span className={`absolute inset-x-0 bottom-0 h-[2px] ${current ? 'bg-accent' : 'bg-transparent'}`} />
          </button>
        );
      })}
    </nav>
  );
}