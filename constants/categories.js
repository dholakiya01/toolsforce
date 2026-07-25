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
  {
    slug: 'generator',
    name: 'Generator Tools',
    description: 'QR codes, barcodes, passwords and more — instant, free, no watermark.',
    icon: 'AutoAwesome',
  },
  {
    slug: 'business',
    name: 'Business Tools',
    description: 'Invoices, quotes and paperwork for freelancers and companies — free, no watermark.',
    icon: 'Business',
  },
  {
    slug: 'data',
    name: 'Data Tools',
    description: 'Turn spreadsheets into charts and other data utilities — free, in your browser.',
    icon: 'BarChart',
  },
  {
    slug: 'audio',
    name: 'Audio Tools',
    description: 'Text to speech and speech to text, powered by your browser — free, no upload.',
    icon: 'Mic',
  },
  {
    slug: 'code',
    name: 'Developer Tools',
    description: 'Developer tools for programmers and developers — free, no upload.',
    icon: 'Code',
  },
  {
    slug: 'education',
    name: 'Education Tools',
    description: 'Learn data structures, algorithms and other CS fundamentals visually — free.',
    icon: 'School',
  },
  // {
  //   slug: 'video',
  //   name: 'Video Tools',
  //   description: 'Watermark and edit your own video files — free, entirely in your browser.',
  //   icon: 'Movie',
  // },
  // Future categories — no code changes needed elsewhere to add these:
  // { slug: 'pdf', name: 'PDF Tools', description: 'Merge, split and convert PDFs.', icon: 'PictureAsPdf' },
  { slug: 'text', name: 'Text Tools', description: 'Format, count and clean up text.', icon: 'TextFields' },
  // { slug: 'code', name: 'Code Tools', description: 'Format and validate code snippets.', icon: 'Terminal' },
  // { slug: 'seo', name: 'SEO Tools', description: 'Audit and improve on-page SEO.', icon: 'TrendingUp' },
];

export function getCategoryBySlug(slug) {
  return categories.find((c) => c.slug === slug) || null;
}
