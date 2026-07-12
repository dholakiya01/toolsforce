import Breadcrumb from '@/components/common/Breadcrumb';
import ToolCard from '@/components/common/ToolCard';
import { getAllTools } from '@/lib/tools/registry';

export const metadata = { title: 'All tools' };

export default function AllToolsPage() {
  const tools = getAllTools();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'All tools', url: '/tools' }]} />
      <h1 className="mt-4 font-display text-3xl text-ink">All tools</h1>
      <p className="mt-2 text-ink/60 font-body">{tools.length} tools and counting.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={`${tool.category}-${tool.slug}`} tool={tool} />
        ))}
      </div>
    </div>
  );
}
