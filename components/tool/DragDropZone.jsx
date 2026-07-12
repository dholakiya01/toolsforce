'use client';
import { useDragDrop } from '@/hooks/useDragDrop';
import { useRef } from 'react';

export default function DragDropZone({ onFile, accept = 'image/*', hint = 'PNG, JPG, WEBP, GIF' }) {
  const inputRef = useRef(null);
  const { isDragging, onDragOver, onDragLeave, onDrop } = useDragDrop(onFile);

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition-colors ${
        isDragging ? 'border-accent bg-accent-light' : 'border-line bg-base hover:border-accent/50'
      }`}
    >
      <p className="font-display text-base text-ink">Drop a file here, or click to browse</p>
      <p className="mt-1 text-xs text-ink/50 font-mono">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
