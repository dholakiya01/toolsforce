'use client';
import { useState, useCallback } from 'react';
import { validateFile } from '@/utils/validation';

export function useFileUpload({ allowedTypes = [], maxSize } = {}) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const handleFile = useCallback(
    (selectedFile) => {
      const { valid, error: validationError } = validateFile(selectedFile, { allowedTypes, maxSize });
      if (!valid) {
        setError(validationError);
        setFile(null);
        return;
      }
      setError(null);
      setFile(selectedFile);
    },
    [allowedTypes, maxSize]
  );

  const reset = useCallback(() => {
    setFile(null);
    setError(null);
  }, []);

  return { file, error, handleFile, reset };
}
