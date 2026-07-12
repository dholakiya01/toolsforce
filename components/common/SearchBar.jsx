'use client';
import { useSearch } from '@/hooks/useSearch';
import Link from 'next/link';

export default function SearchBar({ placeholder = 'Search 500+ tools… (e.g. "base64", "image")' }) {
  const { query, setQuery, results } = useSearch();

  return (
    <div className="relative w-full max-w-xl">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-line bg-surface px-4 py-3 font-mono text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-accent"
      />
      {query.trim() && (
        <div className="absolute z-20 mt-2 w-full rounded-md border border-line bg-surface shadow-lg overflow-hidden">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink/50 font-body">No tools found for &ldquo;{query}&rdquo;.</p>
          ) : (
            results.map((tool) => (
              <Link
                key={`${tool.category}-${tool.slug}`}
                href={`/${tool.category}/${tool.slug}`}
                className="block px-4 py-3 hover:bg-accent-light transition-colors border-b border-line last:border-0"
              >
                <p className="font-medium text-ink text-sm">{tool.title}</p>
                <p className="text-xs text-ink/50 font-mono uppercase tracking-wide">{tool.category}</p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
