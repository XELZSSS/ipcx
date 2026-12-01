export default function ToastStack({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-1.5">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`border bg-panel px-3.5 py-2.5 font-mono text-body leading-snug transition-opacity duration-150 ${
            toast.tone === 'danger' ? 'border-danger/50 text-danger' : 'border-accent/50 text-ink'
          } ${toast.leaving ? 'opacity-0' : 'opacity-100'}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}