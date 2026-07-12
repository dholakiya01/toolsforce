// Master category list — the whitelist app/[category] validates against.
// Adding a new category later = add one entry here + a matching data/tools/*.json file.
export const categories = [
  {
    slug: 'image',
    name: 'Image Tools',
    description: 'Convert, encode and inspect images entirely in your browser.',
    icon: 'Image',
  },
  {
    slug: 'html',
    name: 'HTML Tools',
    description: 'Preview, format and debug raw HTML instantly.',
    icon: 'Code',
  },
  // Future categories — no code changes needed elsewhere to add these:
  { slug: 'pdf', name: 'PDF Tools', description: 'Merge, split and convert PDFs.', icon: 'PictureAsPdf' },
  { slug: 'text', name: 'Text Tools', description: 'Format, count and clean up text.', icon: 'TextFields' },
  { slug: 'code', name: 'Code Tools', description: 'Format and validate code snippets.', icon: 'Terminal' },
  { slug: 'seo', name: 'SEO Tools', description: 'Audit and improve on-page SEO.', icon: 'TrendingUp' },
];

export function getCategoryBySlug(slug) {
  return categories.find((c) => c.slug === slug) || null;
}
