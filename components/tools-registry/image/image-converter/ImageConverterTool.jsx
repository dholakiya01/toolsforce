'use client';
import { useState, useCallback } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { IMAGE_MIME_TYPES } from '@/utils/mimeTypes';
import { formatBytes } from '@/utils/formatting';

const FORMATS = [
    { id: 'image/png', label: 'PNG', ext: 'png' },
    { id: 'image/jpeg', label: 'JPG', ext: 'jpg' },
    { id: 'image/webp', label: 'WEBP', ext: 'webp' },
    // { id: 'image/svg', label: 'svg', ext: 'svg' },
];

export default function ImageConverterTool() {
    const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: IMAGE_MIME_TYPES });
    const [previewUrl, setPreviewUrl] = useState('');
    const [originalDims, setOriginalDims] = useState({ width: 0, height: 0 });
    const [format, setFormat] = useState('image/jpeg');
    const [quality, setQuality] = useState(0.9);
    const [width, setWidth] = useState('');
    const [height, setHeight] = useState('');
    const [maintainRatio, setMaintainRatio] = useState(true);
    const [outputUrl, setOutputUrl] = useState('');
    const [outputSize, setOutputSize] = useState(0);
    const [converting, setConverting] = useState(false);

    const processFile = useCallback(
        (selected) => {
            handleFile(selected);
            setOutputUrl('');
            const reader = new FileReader();
            reader.onload = () => {
                setPreviewUrl(reader.result);
                const img = new Image();
                img.onload = () => {
                    setOriginalDims({ width: img.width, height: img.height });
                    setWidth(String(img.width));
                    setHeight(String(img.height));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(selected);
        },
        [handleFile]
    );

    const handleWidthChange = (val) => {
        setWidth(val);
        if (maintainRatio && originalDims.width) {
            const ratio = originalDims.height / originalDims.width;
            setHeight(String(Math.round(Number(val) * ratio) || ''));
        }
    };

    const handleHeightChange = (val) => {
        setHeight(val);
        if (maintainRatio && originalDims.height) {
            const ratio = originalDims.width / originalDims.height;
            setWidth(String(Math.round(Number(val) * ratio) || ''));
        }
    };

    const handleConvert = useCallback(() => {
        if (!previewUrl) return;
        setConverting(true);

        const img = new Image();
        img.onload = () => {
            const targetW = Number(width) || img.width;
            const targetH = Number(height) || img.height;
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');

            // JPEG has no alpha channel — fill white first so transparent areas
            // don't turn black.
            if (format === 'image/jpeg') {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, targetW, targetH);
            }
            ctx.drawImage(img, 0, 0, targetW, targetH);

            canvas.toBlob(
                (blob) => {
                    setConverting(false);
                    if (!blob) return;
                    setOutputUrl(URL.createObjectURL(blob));
                    setOutputSize(blob.size);
                },
                format,
                format === 'image/png' ? undefined : quality
            );
        };
        img.src = previewUrl;
    }, [previewUrl, width, height, format, quality]);

    const selectedFormatMeta = FORMATS.find((f) => f.id === format) || FORMATS[0];

    const handleDownload = () => {
        if (!outputUrl) return;
        const a = document.createElement('a');
        a.href = outputUrl;
        a.download = `converted.${selectedFormatMeta.ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
    };

    const handleReset = () => {
        resetUpload();
        setPreviewUrl('');
        setOutputUrl('');
        setOutputSize(0);
        setWidth('');
        setHeight('');
    };

    return (
        <div>
            {!file && <DragDropZone onFile={processFile} accept="image/*" hint="PNG, JPG, WEBP or GIF" />}
            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            {file && (
                <>
                    <div className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {previewUrl && <img src={previewUrl} alt={file.name} className="h-16 w-16 rounded-md border border-line object-cover" />}
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                            <p className="text-xs text-ink/50 font-mono">
                                {formatBytes(file.size)} · {originalDims.width}×{originalDims.height} · {file.type}
                            </p>
                        </div>
                    </div>

                    {/* Format + quality */}
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="out-format">
                                Convert to
                            </label>
                            <select
                                id="out-format"
                                value={format}
                                onChange={(e) => setFormat(e.target.value)}
                                className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                            >
                                {FORMATS.map((f) => (
                                    <option key={f.id} value={f.id}>{f.label}</option>
                                ))}
                            </select>
                        </div>

                        {format !== 'image/png' && (
                            <div>
                                <label className="flex justify-between text-xs font-mono uppercase tracking-wide text-ink/40 mb-1">
                                    <span>Quality</span>
                                    <span>{Math.round(quality * 100)}%</span>
                                </label>
                                <input
                                    type="range"
                                    min="0.1"
                                    max="1"
                                    step="0.05"
                                    value={quality}
                                    onChange={(e) => setQuality(Number(e.target.value))}
                                    className="w-full accent-accent"
                                />
                            </div>
                        )}
                    </div>

                    {/* Resize */}
                    <div className="mt-4 grid items-end gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="out-width">
                                Width (px)
                            </label>
                            <input
                                id="out-width"
                                type="number"
                                min="1"
                                value={width}
                                onChange={(e) => handleWidthChange(e.target.value)}
                                className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="out-height">
                                Height (px)
                            </label>
                            <input
                                id="out-height"
                                type="number"
                                min="1"
                                value={height}
                                onChange={(e) => handleHeightChange(e.target.value)}
                                className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                            />
                        </div>
                        <label className="flex items-center gap-2 pb-2.5 text-sm text-ink/70 font-body">
                            <input
                                type="checkbox"
                                checked={maintainRatio}
                                onChange={(e) => setMaintainRatio(e.target.checked)}
                                className="h-4 w-4 accent-accent"
                            />
                            Lock aspect ratio
                        </label>
                    </div>

                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={handleConvert}
                            disabled={converting}
                            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {converting ? 'Converting…' : `Convert to ${selectedFormatMeta.label}`}
                        </button>
                    </div>

                    {outputUrl && (
                        <ResultPanel
                            title="Converted image"
                            actions={<DownloadButton onDownload={handleDownload} label={`Download ${selectedFormatMeta.label}`} />}
                        >
                            <div className="flex flex-wrap items-center gap-4">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                {outputUrl && <img src={outputUrl} alt="Converted preview" className="max-h-48 rounded-md border border-line bg-white object-contain" />}
                                <p className="text-xs text-ink/50 font-mono">
                                    {width}×{height} · {formatBytes(outputSize)}
                                </p>
                            </div>
                        </ResultPanel>
                    )}

                    <div className="mt-4">
                        <ResetButton onReset={handleReset} label="Convert another image" />
                    </div>
                </>
            )}
        </div>
    );
}