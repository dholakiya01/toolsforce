import Link from 'next/link';
import { siteConfig } from '@/constants/siteConfig';
import SearchBar from '@/components/common/SearchBar';

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display text-lg font-semibold text-ink">{siteConfig.name}</span>
          <span className="rounded-full bg-accent-light px-2 py-0.5 font-mono text-[10px] text-accent-dark">beta</span>
        </Link>
        <div className="hidden md:block flex-1 max-w-md">
          <SearchBar placeholder="Search tools…" />
        </div>
        <nav className="flex items-center gap-5 text-sm font-medium text-ink/70 shrink-0">
          <Link href="/tools" className="effect-with-hover">All tools</Link>
          <Link href="/category" className="effect-with-hover">Category</Link>
          {/* <Link href="/blog" className="hidden sm:inline effect-with-hover">Blog</Link> */}
          <Link href="/about" className="hidden sm:inline effect-with-hover">About</Link>
        </nav>
      </div>
    </header>
  );
}
