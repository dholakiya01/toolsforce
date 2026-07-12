import Link from 'next/link';

export default function CTASection() {
  return (
    <section className="mt-14 rounded-lg border border-line bg-ink px-6 py-8 text-center">
      <h2 className="font-display text-xl text-white">Need a tool that isn&apos;t here yet?</h2>
      <p className="mt-2 text-sm text-white/60 font-body">
        ToolsForce is growing every week. Tell us what to build next.
      </p>
      <Link
        href="/contact"
        className="mt-5 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
      >
        Request a tool
      </Link>
    </section>
  );
}
