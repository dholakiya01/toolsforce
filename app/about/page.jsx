import Image from 'next/image';
import Link from 'next/link';
import { getAllTools } from '@/lib/tools/registry';
import { categories } from '@/constants/categories';
import { siteConfig } from '@/constants/siteConfig';

export const metadata = {
  title: 'About',
  description:
    'ToolsHub is a free, browser-based collection of image, document, business, data, audio, video and code tools — built to stay fast, private and free as it grows toward 500+ tools.',
};

export default function AboutPage() {
  const toolCount = getAllTools().length;
  const categoryCount = categories.length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      {/* Hero */}
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Our mission</p>
          <h1 className="mt-2 font-display text-3xl text-ink md:text-4xl">
            Free tools shouldn&apos;t come with a paywall, a watermark, or your data.
          </h1>
          <p className="mt-4 text-ink/70 font-body">
            {siteConfig.name} exists because too many everyday tasks — converting a file, generating an invoice,
            removing a background, reading a QR code — are locked behind subscriptions or buried under ads on
            other &ldquo;free&rdquo; tool sites. We build the same utility, without the catch.
          </p>
        </div>
        <Image
          src="/images/toolshub-mission-illustration.svg"
          alt="Browser window surrounded by icons for image, code, document and chart tools, representing ToolsHub's all-in-one toolset"
          width={640}
          height={480}
          priority
          className="w-full h-auto"
        />
      </section>

      {/* What we're building — specifications */}
      <section className="mt-16 border-t border-line pt-12">
        <h2 className="font-display text-2xl text-ink">What we&apos;re building</h2>
        <p className="mt-2 max-w-2xl text-ink/70 font-body">
          {siteConfig.name} is a single, data-driven hub of small, focused tools — currently {toolCount}{' '}
          of them across {categoryCount} categories, on the way to 500+.
        </p>

        <dl className="mt-8 grid gap-6 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-xs uppercase tracking-wide text-ink/40">Tools live today</dt>
            <dd className="mt-1 font-display text-3xl text-accent">{toolCount}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wide text-ink/40">Categories</dt>
            <dd className="mt-1 font-display text-3xl text-accent">{categoryCount}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wide text-ink/40">Signups required</dt>
            <dd className="mt-1 font-display text-3xl text-accent">0</dd>
          </div>
        </dl>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            'Image tools — convert, watermark, remove backgrounds, edit photos',
            'Business tools — invoices, salary, GST, EMI and loan calculators',
            'Data tools — spreadsheet charts, JSON tree viewer, diagram creator',
            'Code tools — JSON formatting/conversion, console color codes',
            'Audio & video — text-to-speech, speech-to-text, watermarking',
            'PDF & document tools — conversion, generation and formatting',
          ].map((line) => (
            <li key={line} className="flex gap-2.5 rounded-md border border-line bg-surface p-3 text-sm text-ink/80 font-body">
              <span className="font-mono text-success">✓</span>
              {line}
            </li>
          ))}
        </ul>
      </section>

      {/* Vision */}
      <section className="mt-16 border-t border-line pt-12">
        <h2 className="font-display text-2xl text-ink">Our vision</h2>
        <p className="mt-3 max-w-2xl text-ink/70 font-body">
          We want {siteConfig.name} to be the tool you reach for by default — not because it&apos;s the only
          option, but because it&apos;s the one that respects your time and your files. As we grow toward
          hundreds of tools, every new addition follows the same rule: it has to work without an account,
          without a watermark, and without quietly uploading your data somewhere it doesn&apos;t need to go.
        </p>
      </section>

      {/* Privacy / how it works */}
      <section className="mt-16 grid items-center gap-10 border-t border-line pt-12 md:grid-cols-2">
        <Image
          src="/images/toolshub-privacy-illustration.svg"
          alt="Laptop displaying a shield and lock icon, illustrating that files are processed on-device rather than uploaded"
          width={640}
          height={400}
          className="order-2 w-full h-auto md:order-1"
        />
        <div className="order-1 md:order-2">
          <h2 className="font-display text-2xl text-ink">Built to run on your device, not our servers</h2>
          <p className="mt-3 text-ink/70 font-body">
            Wherever it&apos;s technically possible, {siteConfig.name}&apos;s tools run entirely in your
            browser — image conversion, PDF generation, video watermarking and more happen on your device using
            the same web platform APIs (Canvas, WebAssembly, IndexedDB) that power professional design and
            engineering tools. Your files are never a product.
          </p>
        </div>
      </section>

      <section className="mt-16 rounded-lg border border-line bg-ink px-6 py-10 text-center">
        <h2 className="font-display text-xl text-white">Have a tool idea?</h2>
        <p className="mt-2 text-sm text-white/60 font-body">Tell us what&apos;s missing and we&apos;ll consider building it next.</p>
        <Link
          href="/contact"
          className="mt-5 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
        >
          Suggest a tool
        </Link>
      </section>
    </div>
  );
}