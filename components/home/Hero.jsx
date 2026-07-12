import SearchBar from '@/components/common/SearchBar';

export default function Hero() {
  return (
    <section className="border-b border-line bg-base">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">$ npx ToolsForce --run anything</p>
        <h1 className="mt-4 font-display text-4xl md:text-6xl text-ink tracking-tight">
          Free tools that <span className="text-accent">just run</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base md:text-lg text-ink/60 font-body">
          No signup, no watermark, no server round-trip when it isn&apos;t needed —
          image, HTML, PDF, text and code tools, all in one place.
        </p>
        <div className="mt-8 flex justify-center">
          <SearchBar />
        </div>
      </div>
    </section>
  );
}
