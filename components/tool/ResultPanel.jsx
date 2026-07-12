export default function ResultPanel({ title = 'Result', children, actions }) {
  return (
    <div className="mt-6 rounded-lg border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs uppercase tracking-wider text-ink/40">{title}</p>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
