'use client';
import { useState, useCallback } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { IMAGE_MIME_TYPES } from '@/utils/mimeTypes';

const CHECKERBOARD_STYLE = {
  backgroundImage:
    'linear-gradient(45deg, #e4e7e4 25%, transparent 25%), linear-gradient(-45deg, #e4e7e4 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e4e7e4 75%), linear-gradient(-45deg, transparent 75%, #e4e7e4 75%)',
  backgroundSize: '16px 16px',
  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
};

export default function ImageBgRemoverTool() {
  const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: IMAGE_MIME_TYPES });
  const [previewUrl, setPreviewUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processError, setProcessError] = useState(null);

  const processFile = useCallback(
    (selected) => {
      handleFile(selected);
      setResultUrl('');
      setProcessError(null);
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(selected);
    },
    [handleFile]
  );

  const handleRemoveBackground = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(0);
    setProcessError(null);
    try {
      // Client-only ML model — dynamically imported so it never touches the
      // server bundle. Runs fully in-browser via WASM; the model file is
      // fetched once and cached by the browser.
      const { removeBackground } = await import('@imgly/background-removal');
      const blob = await removeBackground(file, {
        progress: (_key, current, total) => {
          if (total) setProgress(Math.round((current / total) * 100));
        },
      });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setProcessError('Could not remove the background — try a different image, or check your connection (the AI model downloads on first use).');
    } finally {
      setProcessing(false);
    }
  }, [file]);

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = 'background-removed.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleReset = () => {
    resetUpload();
    setPreviewUrl('');
    setResultUrl('');
    setProgress(0);
    setProcessError(null);
  };

  return (
    <div>
      {!file && <DragDropZone onFile={processFile} accept="image/*" hint="PNG, JPG or WEBP" />}
      {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

      {file && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-mono uppercase tracking-wide text-ink/40">Original</p>
              <div className="rounded-md border border-line bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
               { previewUrl && <img src={previewUrl} alt="Original" className="max-h-72 w-full object-contain" />}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-mono uppercase tracking-wide text-ink/40">Background removed</p>
              <div className="rounded-md border border-line p-2" style={CHECKERBOARD_STYLE}>
                {resultUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={resultUrl} alt="Background removed" className="max-h-72 w-full object-contain" />
                ) : (
                  <div className="flex h-72 items-center justify-center text-sm text-ink/40 font-body">
                    {processing ? `Processing… ${progress}%` : 'Result will appear here'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {processError && <p className="mt-3 text-sm text-red-600 font-body">{processError}</p>}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRemoveBackground}
              disabled={processing}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? `Removing background… ${progress}%` : 'Remove background'}
            </button>
            {resultUrl && <DownloadButton onDownload={handleDownload} label="Download PNG" />}
          </div>

          <p className="mt-3 text-xs text-ink/40 font-mono">
            The first run downloads a small AI model to your browser (cached after that) — everything runs on your device, nothing is uploaded.
          </p>

          <div className="mt-4">
            <ResetButton onReset={handleReset} label="Try another image" />
          </div>
        </>
      )}
    </div>
  );
}