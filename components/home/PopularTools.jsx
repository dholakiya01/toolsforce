import ToolCard from '@/components/common/ToolCard';
import { getAllTools } from '@/lib/tools/registry';

export default function PopularTools() {
  const tools = getAllTools();
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 border-t border-line">
      <h2 className="font-display text-2xl text-ink">Popular tools</h2>
      <p className="mt-1 text-sm text-ink/60 font-body">Hand-picked, most-used tools right now.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={`${tool.category}-${tool.slug}`} tool={tool} />
        ))}
      </div>
    </section>
  );
}
