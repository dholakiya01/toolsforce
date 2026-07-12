import Breadcrumb from '@/components/common/Breadcrumb';
import ToolHeader from '@/components/tool/ToolHeader';
import ToolDescription from '@/components/tool/ToolDescription';
import ToolSidebar from '@/components/tool/ToolSidebar';
import FeatureList from '@/components/tool/FeatureList';
import HowToUse from '@/components/tool/HowToUse';
import FAQBlock from '@/components/tool/FAQBlock';
import RelatedTools from '@/components/tool/RelatedTools';
import CTASection from '@/components/tool/CTASection';
import { getCategoryBySlug } from '@/constants/categories';
import { getToolsByCategory, getRelatedTools } from '@/lib/tools/registry';
import { buildSoftwareApplicationSchema } from '@/lib/seo/jsonld';

// This ONE layout renders every tool page — current and future.
// The only thing that changes per tool is `tool` (data) and `children` (the engine).
export default function ToolLayout({ tool, children }) {
  const category = getCategoryBySlug(tool.category);
  const siblingTools = getToolsByCategory(tool.category);
  const related = getRelatedTools(tool);
  const schema = buildSoftwareApplicationSchema(tool);

  const breadcrumbItems = [
    { name: 'Home', url: '/' },
    { name: category?.name || tool.category, url: `/${tool.category}` },
    { name: tool.title, url: `/${tool.category}/${tool.slug}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Breadcrumb items={breadcrumbItems} />

      <div className="mt-6 flex gap-10">
        <div className="min-w-0 flex-1">
          <ToolHeader title={tool.title} />
          <ToolDescription description={tool.shortDescription} />

          {/* The interactive engine is injected here — Client Component boundary */}
          <div className="mt-8">{children}</div>

          <FeatureList features={tool.features} />
          <HowToUse steps={tool.howToUse} />
          <FAQBlock faq={tool.faq} />
          <RelatedTools tools={related} />
          <CTASection />
        </div>

        <ToolSidebar category={tool.category} tools={siblingTools} currentSlug={tool.slug} />
      </div>
    </div>
  );
}
