import imageTools from '@/data/tools/image.json';
import htmlTools from '@/data/tools/html.json';
import generatorTools from '@/data/tools/generator.json';
import businessTools from '@/data/tools/business.json';
import dataTools from '@/data/tools/data.json';
import audioTools from '@/data/tools/audio.json';
import codeTools from '@/data/tools/code.json';
import textTools from '@/data/tools/text.json';
import pdfTools from '@/data/tools/pdf.json';
import videoTools from '@/data/tools/video.json';
import educationTools from '@/data/tools/education.json';
import seoTools from '../../data/tools/seo.json';

// Central merge point. To onboard a new category's tools later, just
// import its JSON here and spread it into ALL_TOOLS — nothing else changes.
const ALL_TOOLS = [...imageTools, ...htmlTools, ...generatorTools, ...businessTools, ...dataTools, ...audioTools, ...codeTools, ...textTools, ...pdfTools, ...videoTools, ...educationTools, ...seoTools];

export function getAllTools() {
  return ALL_TOOLS;
}

export function getToolBySlug(category, slug) {
  return (
    ALL_TOOLS.find((t) => t.category === category && t.slug === slug) || null
  );
}

export function getToolsByCategory(category) {
  return ALL_TOOLS.filter((t) => t.category === category);
}

export function getRelatedTools(tool) {
  if (!tool?.relatedTools?.length) return [];
  return ALL_TOOLS.filter((t) => tool.relatedTools.includes(t.slug));
}

export function searchTools(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ALL_TOOLS.filter((t) => {
    return (
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });
}
