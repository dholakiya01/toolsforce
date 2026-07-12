import Link from 'next/link';
import { buildBreadcrumbSchema } from '@/lib/seo/jsonld';

// Server Component — renders visible breadcrumb + emits Breadcrumb JSON-LD.
export default function Breadcrumb({ items }) {
  const schema = buildBreadcrumbSchema(items);
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink/60 font-body">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.url} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-line">/</span>}
            {i === items.length - 1 ? (
              <span className="text-ink font-medium">{item.name}</span>
            ) : (
              <Link href={item.url} className="hover:text-accent transition-colors">
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
