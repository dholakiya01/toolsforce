import Link from 'next/link';

export default function ToolSidebar({ category, tools, currentSlug }) {
  if (!tools?.length) return null;
  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-24 rounded-lg border border-line bg-surface p-4">
        <p className="font-mono text-xs uppercase tracking-wider text-ink/40">
          More {category} tools
        </p>
        <ul className="mt-3 space-y-1">
          {tools.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/${tool.category}/${tool.slug}`}
                className={`block rounded-md px-2.5 py-2 text-sm transition-colors ${
                  tool.slug === currentSlug
                    ? 'bg-accent-light text-accent-dark font-medium'
                    : 'text-ink/70 hover:bg-base'
                }`}
              >
                {tool.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
