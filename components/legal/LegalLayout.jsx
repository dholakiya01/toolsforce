import Link from "next/link";

export default function LegalLayout({ title, updated, intro, sections }) {
  return (
    <main className="bg-base min-h-screen">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <nav className="mb-6 text-sm text-ink/60">
          <Link href="/" className="hover:text-accent">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{title}</span>
        </nav>

        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-ink/60">Last updated: {updated}</p>
        {intro && <p className="mt-6 text-base leading-7 text-ink/80">{intro}</p>}

        <div className="mt-10 space-y-8">
          {sections.map((s, i) => (
            <section key={s.heading} className="rounded-xl border border-line bg-surface p-6">
              <h2 className="font-display text-xl font-semibold text-ink">
                {i + 1}. {s.heading}
              </h2>
              {s.paragraphs?.map((p, idx) => (
                <p key={idx} className="mt-3 text-sm leading-7 text-ink/80">{p}</p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-ink/80">
                  {s.list.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4 border-t border-line pt-6 text-sm">
          <Link href="/privacy-policy" className="text-accent hover:text-accent-dark">Privacy Policy</Link>
          <Link href="/terms-of-service" className="text-accent hover:text-accent-dark">Terms of Service</Link>
        </div>
      </div>
    </main>
  );
}