'use client';
import { useState, useCallback } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { extractPdfPages, buildDocxFromPages } from '@/utils/pdfToWord';

export default function PdfToWordTool() {
  const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: ['application/pdf'] });
  const [status, setStatus] = useState('idle'); // idle | extracting | converting | done | error
  const [pages, setPages] = useState([]);
  const [docxBlob, setDocxBlob] = useState(null);
  const [processError, setProcessError] = useState(null);

  const processFile = useCallback(
    (selected) => {
      handleFile(selected);
      setPages([]);
      setDocxBlob(null);
      setProcessError(null);
      setStatus('idle');
    },
    [handleFile]
  );

  const handleConvert = useCallback(async () => {
    if (!file) return;
    setProcessError(null);
    setStatus('extracting');
    try {
      const extractedPages = await extractPdfPages(file);
      setPages(extractedPages);
      setStatus('converting');
      const blob = await buildDocxFromPages(extractedPages);
      setDocxBlob(blob);
      setStatus('done');
    } catch {
      setProcessError("Could not convert this PDF — it may be scanned/image-based (no selectable text) or password-protected.");
      setStatus('error');
    }
  }, [file]);

  const handleDownload = () => {
    if (!docxBlob) return;
    const url = URL.createObjectURL(docxBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(file?.name || 'converted').replace(/\.pdf$/i, '')}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    resetUpload();
    setPages([]);
    setDocxBlob(null);
    setProcessError(null);
    setStatus('idle');
  };

  return (
    <div>
      {!file && <DragDropZone onFile={processFile} accept="application/pdf,.pdf" hint="PDF file" />}
      {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

      {file && (
        <>
          <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-4">
            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
            <ResetButton onReset={handleReset} label="Choose a different file" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={status === 'extracting' || status === 'converting'}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'extracting' ? 'Reading PDF…' : status === 'converting' ? 'Building Word file…' : 'Convert to Word'}
            </button>
            {docxBlob && <DownloadButton onDownload={handleDownload} label="Download .docx" />}
          </div>

          {processError && <p className="mt-3 text-sm text-red-600 font-body">{processError}</p>}

          {status === 'done' && (
            <div className="mt-4 rounded-md border border-line bg-surface p-4">
              <p className="text-sm text-ink/70 font-body">
                Extracted {pages.length} page{pages.length === 1 ? '' : 's'} of text. Preview of the first page:
              </p>
              <p className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-base p-3 font-mono text-xs text-ink/70">
                {pages[0]?.paragraphs.join('\n\n') || '(no text found on this page)'}
              </p>
            </div>
          )}

          <p className="mt-3 text-xs text-ink/40 font-mono">
            Works best on text-based PDFs. Scanned/image PDFs and complex layouts (tables, multi-column) may not convert cleanly.
          </p>
        </>
      )}
    </div>
  );
}
