import Link from 'next/link';

export default function CategoryCard({ category, toolCount = 0 }) {
  return (
    <Link
      href={`/${category.slug}`}
      className="group block rounded-lg border border-line bg-surface p-5 transition-all hover:border-accent hover:shadow-md"
    >
      <p className="font-mono text-xs uppercase tracking-wider text-accent">$ {category.slug}</p>
      <h3 className="mt-2 font-display text-lg text-ink">{category.name}</h3>
      <p className="mt-1 text-sm text-ink/60 font-body">{category.description}</p>
      <p className="mt-3 text-xs font-mono text-ink/40">
        {toolCount} {toolCount === 1 ? 'tool' : 'tools'}
      </p>
    </Link>
  );
}
