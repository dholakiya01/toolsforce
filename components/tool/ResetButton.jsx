'use client';

export default function ResetButton({ onReset, label = 'Reset' }) {
  return (
    <button
      type="button"
      onClick={onReset}
      className="rounded-md px-4 py-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
    >
      {label}
    </button>
  );
}
