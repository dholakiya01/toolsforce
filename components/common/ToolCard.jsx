import Link from 'next/link';

export default function ToolCard({ tool }) {
  return (
    <Link
      href={`/${tool.category}/${tool.slug}`}
      className="group block rounded-lg border border-line bg-surface p-5 transition-all hover:border-accent hover:shadow-md"
    >
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink/40">{tool.category}</p>
      <h3 className="mt-1.5 font-display text-base text-ink group-hover:text-accent transition-colors">
        {tool.title}
      </h3>
      <p className="mt-1.5 text-sm text-ink/60 font-body line-clamp-2">{tool.shortDescription}</p>
    </Link>
  );
}
