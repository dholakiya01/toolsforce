import { siteConfig } from '@/constants/siteConfig';
import { categories } from '@/constants/categories';
import { getAllTools } from '@/lib/tools/registry';

export default function sitemap() {
  const staticRoutes = ['', '/tools', '/about', '/category', '/terms-of-service','/privacy-policy'].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${siteConfig.url}/${c.slug}`,
    lastModified: new Date(),
  }));

  const toolRoutes = getAllTools().map((t) => ({
    url: `${siteConfig.url}/${t.category}/${t.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...categoryRoutes, ...toolRoutes];
}
