import { notFound } from 'next/navigation';
import { categories, getCategoryBySlug } from '@/constants/categories';
import { getToolsByCategory } from '@/lib/tools/registry';
import { generateCategoryMetadata } from '@/lib/seo/metadata';
import Breadcrumb from '@/components/common/Breadcrumb';
import ToolCard from '@/components/common/ToolCard';

export async function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  return generateCategoryMetadata(category);
}

export default async function CategoryPage({ params }) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const tools = getToolsByCategory(slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: category.name, url: `/${category.slug}` }]} />
      <h1 className="mt-4 font-display text-3xl text-ink">{category.name}</h1>
      <p className="mt-2 max-w-xl text-ink/60 font-body">{category.description}</p>

      {tools.length === 0 ? (
        <p className="mt-10 text-sm text-ink/50 font-mono">
          No tools published in this category yet — check back soon.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
