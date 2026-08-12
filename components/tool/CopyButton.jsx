'use client';
import { useCopy } from '@/hooks/useCopy';

export default function CopyButton({ text, label = 'Copy' }) {
  console.log(text, "text...");

  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      disabled={!text}
      className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-accent effect-with-hover disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {copied ? 'Copied ✓' : label}
    </button>
  );
}
