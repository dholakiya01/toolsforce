'use client';
import { useCallback } from 'react';
import { downloadText, downloadDataUrl } from '@/utils/downloadHelpers';

export function useDownload() {
  const downloadAsText = useCallback((text, filename, mime) => {
    downloadText(text, filename, mime);
  }, []);

  const downloadAsDataUrl = useCallback((dataUrl, filename) => {
    downloadDataUrl(dataUrl, filename);
  }, []);

  return { downloadAsText, downloadAsDataUrl };
}
