export default function FeatureList({ features }) {
  if (!features?.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl text-ink">Features</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {features.map((f) => (
          <li key={f} className="flex gap-2.5 rounded-md border border-line bg-surface p-3 text-sm text-ink/80 font-body">
            <span className="text-success font-mono">✓</span>
            {f}
          </li>
        ))}
      </ul>
    </section>
  );
}
