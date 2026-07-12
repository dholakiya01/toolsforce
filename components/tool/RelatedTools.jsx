import ToolCard from '@/components/common/ToolCard';

export default function RelatedTools({ tools }) {
  if (!tools?.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl text-ink">Related tools</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={`${tool.category}-${tool.slug}`} tool={tool} />
        ))}
      </div>
    </section>
  );
}
