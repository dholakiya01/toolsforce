export default function ToolHeader({ title }) {
  return (
    <header className="border-b border-line pb-6">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">$ run --tool</p>
      <h1 className="mt-2 font-display text-3xl md:text-4xl text-ink tracking-tight">{title}</h1>
    </header>
  );
}
