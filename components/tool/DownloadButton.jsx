'use client';

export default function DownloadButton({ onDownload, label = 'Download', disabled }) {
  return (
    <button
      type="button"
      onClick={onDownload}
      disabled={disabled}
      className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {label}
    </button>
  );
}
