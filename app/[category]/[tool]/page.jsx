import { notFound } from 'next/navigation';
import { getAllTools, getToolBySlug } from '@/lib/tools/registry';
import { generateToolMetadata } from '@/lib/seo/metadata';
import ToolLayout from '@/components/tool/ToolLayout';
import { toolRegistry } from '@/components/tools-registry';

// Pre-renders EVERY tool page at build time — this is the one template
// that will serve all 500+ future tools without any new route files.
export async function generateStaticParams() {
  return getAllTools().map((t) => ({ category: t.category, tool: t.slug }));
}

export async function generateMetadata({ params }) {
  const { category, tool: toolSlug } = await params;
  const tool = getToolBySlug(category, toolSlug);
  if (!tool) return {};
  return generateToolMetadata(tool);
}

export default async function ToolPage({ params }) {
  const { category, tool: toolSlug } = await params;
  const tool = getToolBySlug(category, toolSlug);
  if (!tool) notFound();

  const ToolEngine = toolRegistry[tool.engineComponent];
  if (!ToolEngine) notFound();

  return (
    <ToolLayout tool={tool}>
      <ToolEngine />
    </ToolLayout>
  );
}
