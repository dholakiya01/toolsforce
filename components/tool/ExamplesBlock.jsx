export default function ExamplesBlock({ children }) {
  if (!children) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl text-ink">Example</h2>
      <div className="mt-4 rounded-md border border-line bg-base p-4 font-mono text-xs text-ink/70 overflow-x-auto">
        {children}
      </div>
    </section>
  );
}
