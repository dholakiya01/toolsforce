'use client';
import { useState, useCallback, useRef } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { IMAGE_MIME_TYPES } from '@/utils/mimeTypes';

const DEFAULT_FILTERS = { brightness: 100, contrast: 100, saturation: 100, blur: 0, grayscale: 0, sepia: 0, invert: 0 };

function buildFilterString(f) {
  return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) blur(${f.blur}px) grayscale(${f.grayscale}%) sepia(${f.sepia}%) invert(${f.invert}%)`;
}

const sliderRow = 'flex justify-between text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

export default function PhotoEditorTool() {
  const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: IMAGE_MIME_TYPES });
  const [workingUrl, setWorkingUrl] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [cropMode, setCropMode] = useState(false);
  const [cropRect, setCropRect] = useState(null);

  const imgRef = useRef(null);
  const containerRef = useRef(null);
  const dragStartRef = useRef(null);

  const processFile = useCallback(
    (selected) => {
      handleFile(selected);
      setFilters(DEFAULT_FILTERS);
      setCropMode(false);
      setCropRect(null);
      const reader = new FileReader();
      reader.onload = () => setWorkingUrl(reader.result);
      reader.readAsDataURL(selected);
    },
    [handleFile]
  );

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const rotate = (deg) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const swap = deg === 90 || deg === 270;
      canvas.width = swap ? img.height : img.width;
      canvas.height = swap ? img.width : img.height;
      const ctx = canvas.getContext('2d');
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      setWorkingUrl(canvas.toDataURL('image/png'));
    };
    img.src = workingUrl;
  };

  const flip = (axis) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (axis === 'horizontal') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      } else {
        ctx.translate(0, canvas.height);
        ctx.scale(1, -1);
      }
      ctx.drawImage(img, 0, 0);
      setWorkingUrl(canvas.toDataURL('image/png'));
    };
    img.src = workingUrl;
  };

  const handlePointerDown = (e) => {
    if (!cropMode || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    dragStartRef.current = { x, y };
    setCropRect({ x, y, w: 0, h: 0 });
  };

  const handlePointerMove = (e) => {
    if (!cropMode || !dragStartRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    const start = dragStartRef.current;
    setCropRect({ x: Math.min(start.x, x), y: Math.min(start.y, y), w: Math.abs(x - start.x), h: Math.abs(y - start.y) });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const applyCrop = () => {
    if (!cropRect || !imgRef.current || cropRect.w < 4 || cropRect.h < 4) return;
    const img = imgRef.current;
    const scaleX = img.naturalWidth / img.clientWidth;
    const scaleY = img.naturalHeight / img.clientHeight;
    const sx = cropRect.x * scaleX;
    const sy = cropRect.y * scaleY;
    const sw = cropRect.w * scaleX;
    const sh = cropRect.h * scaleY;

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    setWorkingUrl(canvas.toDataURL('image/png'));
    setCropMode(false);
    setCropRect(null);
  };

  const handleDownload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      // Filters are only baked in at export time — the on-screen preview
      // applies them live via CSS, so crop/rotate/flip always work on the
      // clean source pixels.
      ctx.filter = buildFilterString(filters);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'edited-photo.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    img.src = workingUrl;
  };

  const handleReset = () => {
    resetUpload();
    setWorkingUrl('');
    setFilters(DEFAULT_FILTERS);
    setCropMode(false);
    setCropRect(null);
  };

  return (
    <div>
      {!file && <DragDropZone onFile={processFile} accept="image/*" hint="PNG, JPG or WEBP" />}
      {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

      {file && (
        <>
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative inline-block max-w-full rounded-md border border-line bg-white p-1 ${cropMode ? 'cursor-crosshair' : ''}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {imgRef && <img
              ref={imgRef}
              src={workingUrl}
              alt="Editing preview"
              draggable={false}
              style={{ filter: buildFilterString(filters), maxWidth: '100%', maxHeight: '24rem', display: 'block' }}
            />}
            {cropMode && cropRect && (
              <div
                className="pointer-events-none absolute border-2 border-accent bg-accent/10"
                style={{ left: cropRect.x, top: cropRect.y, width: cropRect.w, height: cropRect.h }}
              />
            )}
          </div>

          {/* Transform controls */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => rotate(90)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Rotate 90°</button>
            <button type="button" onClick={() => rotate(180)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Rotate 180°</button>
            <button type="button" onClick={() => flip('horizontal')} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Flip horizontal</button>
            <button type="button" onClick={() => flip('vertical')} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Flip vertical</button>
            {!cropMode ? (
              <button type="button" onClick={() => setCropMode(true)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Crop</button>
            ) : (
              <>
                <button type="button" onClick={applyCrop} className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">Apply crop</button>
                <button type="button" onClick={() => { setCropMode(false); setCropRect(null); }} className="rounded-md px-3 py-1.5 text-sm font-medium text-ink/60 hover:text-ink transition-colors">Cancel</button>
              </>
            )}
          </div>

          {/* Filters */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={sliderRow}><span>Brightness</span><span>{filters.brightness}%</span></label>
              <input type="range" min="0" max="200" value={filters.brightness} onChange={(e) => updateFilter('brightness', Number(e.target.value))} className="w-full accent-accent" />
            </div>
            <div>
              <label className={sliderRow}><span>Contrast</span><span>{filters.contrast}%</span></label>
              <input type="range" min="0" max="200" value={filters.contrast} onChange={(e) => updateFilter('contrast', Number(e.target.value))} className="w-full accent-accent" />
            </div>
            <div>
              <label className={sliderRow}><span>Saturation</span><span>{filters.saturation}%</span></label>
              <input type="range" min="0" max="200" value={filters.saturation} onChange={(e) => updateFilter('saturation', Number(e.target.value))} className="w-full accent-accent" />
            </div>
            <div>
              <label className={sliderRow}><span>Blur</span><span>{filters.blur}px</span></label>
              <input type="range" min="0" max="10" step="0.5" value={filters.blur} onChange={(e) => updateFilter('blur', Number(e.target.value))} className="w-full accent-accent" />
            </div>
            <div>
              <label className={sliderRow}><span>Grayscale</span><span>{filters.grayscale}%</span></label>
              <input type="range" min="0" max="100" value={filters.grayscale} onChange={(e) => updateFilter('grayscale', Number(e.target.value))} className="w-full accent-accent" />
            </div>
            <div>
              <label className={sliderRow}><span>Sepia</span><span>{filters.sepia}%</span></label>
              <input type="range" min="0" max="100" value={filters.sepia} onChange={(e) => updateFilter('sepia', Number(e.target.value))} className="w-full accent-accent" />
            </div>
            <div>
              <label className={sliderRow}><span>Invert</span><span>{filters.invert}%</span></label>
              <input type="range" min="0" max="100" value={filters.invert} onChange={(e) => updateFilter('invert', Number(e.target.value))} className="w-full accent-accent" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setFilters(DEFAULT_FILTERS)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Reset filters</button>
            <DownloadButton onDownload={handleDownload} label="Download edited photo" />
          </div>

          <div className="mt-4">
            <ResetButton onReset={handleReset} label="Start over" />
          </div>
        </>
      )}
    </div>
  );
}