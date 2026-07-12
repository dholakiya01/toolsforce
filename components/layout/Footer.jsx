import Link from 'next/link';
import { categories } from '@/constants/categories';
import { siteConfig } from '@/constants/siteConfig';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-base">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="font-display text-lg text-ink">{siteConfig.name}</p>
          <p className="mt-2 text-sm text-ink/60 font-body">{siteConfig.tagline}</p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/40">Categories</p>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="text-ink/70 hover:text-accent transition-colors">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/40">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about" className="text-ink/70 hover:text-accent transition-colors">About</Link></li>
            <li><Link href="/contact" className="text-ink/70 hover:text-accent transition-colors">Contact</Link></li>
            <li><Link href="/blog" className="text-ink/70 hover:text-accent transition-colors">Blog</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/40">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/privacy-policy" className="text-ink/70 hover:text-accent transition-colors">Privacy policy</Link></li>
            <li><Link href="/terms" className="text-ink/70 hover:text-accent transition-colors">Terms</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-ink/40 font-mono">
        © {new Date().getFullYear()} {siteConfig.name}. All tools run free, forever.
      </div>
    </footer>
  );
}
