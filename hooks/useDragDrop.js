'use client';
import { useState, useCallback } from 'react';

export function useDragDrop(onDropFile) {
  const [isDragging, setIsDragging] = useState(false);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) onDropFile(droppedFile);
    },
    [onDropFile]
  );

  return { isDragging, onDragOver, onDragLeave, onDrop };
}
