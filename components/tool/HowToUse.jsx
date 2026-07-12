export default function HowToUse({ steps }) {
  if (!steps?.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl text-ink">How to use</h2>
      <ol className="mt-4 space-y-3">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-3 text-sm text-ink/80 font-body">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-light font-mono text-xs text-accent-dark">
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
