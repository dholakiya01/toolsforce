import { siteConfig } from '@/constants/siteConfig';

export function generateToolMetadata(tool) {
  const url = `${siteConfig.url}${tool.seo.canonical}`;
  return {
    title: tool.seo.title,
    description: tool.seo.description,
    keywords: tool.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: tool.seo.title,
      description: tool.seo.description,
      url,
      siteName: siteConfig.name,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.seo.title,
      description: tool.seo.description,
    },
  };
}

export function generateCategoryMetadata(category) {
  const url = `${siteConfig.url}/${category.slug}`;
  const title = `${category.name} — Free Online ${category.name} | ${siteConfig.name}`;
  return {
    title,
    description: category.description,
    alternates: { canonical: url },
    openGraph: { title, description: category.description, url, siteName: siteConfig.name },
  };
}
