'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';
import { looksLikeBase64 } from '@/utils/validation';

export default function Base64ToImageTool() {
  const [input, setInput] = useState('');
  const { downloadAsDataUrl } = useDownload();

  const { dataUrl, isValid } = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return { dataUrl: '', isValid: false };
    if (!looksLikeBase64(trimmed)) return { dataUrl: '', isValid: false };
    const hasPrefix = trimmed.startsWith('data:image');
    return {
      dataUrl: hasPrefix ? trimmed : `data:image/png;base64,${trimmed}`,
      isValid: true,
    };
  }, [input]);

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="base64-input">
        Paste your Base64 string
      </label>
      <textarea
        id="base64-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={6}
        placeholder="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
        className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
      />

      {input.trim() && !isValid && (
        <p className="mt-2 text-sm text-red-600 font-body">
          That doesn&apos;t look like a valid Base64 string — check for stray whitespace or line breaks.
        </p>
      )}

      {isValid && (
        <>
          <ResultPanel
            title="Preview"
            actions={<DownloadButton onDownload={() => downloadAsDataUrl(dataUrl, 'image.png')} label="Download PNG" />}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {dataUrl && <img src={dataUrl} alt="Decoded preview" className="max-h-72 rounded-md border border-line object-contain" />}
          </ResultPanel>
          <div className="mt-4">
            <ResetButton onReset={() => setInput('')} label="Clear" />
          </div>
        </>
      )}
    </div>
  );
}
