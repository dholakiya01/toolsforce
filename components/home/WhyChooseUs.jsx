const points = [
  { title: 'Private by default', desc: 'Most tools run entirely in your browser — files never touch a server.' },
  { title: 'No watermarks', desc: 'Every output is clean, full-quality, and yours to keep.' },
  { title: 'Built for speed', desc: 'Static, server-rendered pages that load instantly, even on slow connections.' },
];

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 border-t border-line">
      <h2 className="font-display text-2xl text-ink">Why ToolsForce</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {points.map((p) => (
          <div key={p.title}>
            <p className="font-mono text-xs text-accent">///</p>
            <h3 className="mt-1 font-display text-base text-ink">{p.title}</h3>
            <p className="mt-1 text-sm text-ink/60 font-body">{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
