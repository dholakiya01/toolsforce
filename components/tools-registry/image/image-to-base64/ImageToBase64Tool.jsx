'use client';
import { useState, useCallback } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useDownload } from '@/hooks/useDownload';
import { formatBytes } from '@/utils/formatting';
import { IMAGE_MIME_TYPES } from '@/utils/mimeTypes';

export default function ImageToBase64Tool() {
  const { file, error, handleFile, reset } = useFileUpload({ allowedTypes: IMAGE_MIME_TYPES });
  const { downloadAsText } = useDownload();
  const [base64, setBase64] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  const processFile = useCallback((selectedFile) => {
    handleFile(selectedFile);
    const reader = new FileReader();
    reader.onload = () => {
      setBase64(reader.result);
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  }, [handleFile]);

  const handleReset = () => {
    reset();
    setBase64('');
    setPreviewUrl('');
  };

  return (
    <div>
      {!file && <DragDropZone onFile={processFile} accept="image/*" hint="PNG, JPG, WEBP, GIF" />}
      {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

      {file && (
        <>
          <div className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {previewUrl && <img src={previewUrl} alt={file.name} className="h-16 w-16 rounded-md object-cover border border-line" />}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{file.name}</p>
              <p className="text-xs text-ink/50 font-mono">{formatBytes(file.size)} · {file.type}</p>
            </div>
          </div>

          <ResultPanel
            title="Base64 output"
            actions={
              <>
                <CopyButton text={base64} />
                <DownloadButton onDownload={() => downloadAsText(base64, `${file.name}.base64.txt`)} />
              </>
            }
          >
            <textarea
              readOnly
              value={base64}
              rows={6}
              className="w-full resize-none rounded-md border border-line bg-base p-3 font-mono text-xs text-ink/80 focus:outline-none"
            />
          </ResultPanel>

          <div className="mt-4">
            <ResetButton onReset={handleReset} label="Convert another image" />
          </div>
        </>
      )}
    </div>
  );
}
