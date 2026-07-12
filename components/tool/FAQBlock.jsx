import { buildFAQSchema } from '@/lib/seo/jsonld';

export default function FAQBlock({ faq }) {
  if (!faq?.length) return null;
  const schema = buildFAQSchema(faq);
  return (
    <section className="mt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <h2 className="font-display text-xl text-ink">Frequently asked questions</h2>
      <div className="mt-4 divide-y divide-line rounded-md border border-line bg-surface">
        {faq.map((item) => (
          <details key={item.q} className="group p-4">
            <summary className="cursor-pointer list-none font-medium text-sm text-ink flex justify-between items-center">
              {item.q}
              <span className="text-accent font-mono text-xs group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-2 text-sm text-ink/70 font-body">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
