import CategoryCard from '@/components/common/CategoryCard';
import { categories } from '@/constants/categories';
import { getToolsByCategory } from '@/lib/tools/registry';

export default function CategoriesGrid() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h2 className="font-display text-2xl text-ink">Browse by category</h2>
      <p className="mt-1 text-sm text-ink/60 font-body">
        Every tool lives in a category — new categories slot in without touching existing pages.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard
            key={category.slug}
            category={category}
            toolCount={getToolsByCategory(category.slug).length}
          />
        ))}
      </div>
    </section>
  );
}
