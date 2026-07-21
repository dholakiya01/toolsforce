'use client';
import { useState, useCallback, useRef } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { formatBytes } from '@/utils/formatting';
import { POSITIONS, getOverlayExpr, POSITION_FLEX_CLASSES } from '@/utils/watermarkPosition';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';
const CORE_BASE_URL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
const MAX_SIZE = 500 * 1024 * 1024;

function getVideoDimensions(file) {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
            resolve({ width: video.videoWidth, height: video.videoHeight });
            URL.revokeObjectURL(video.src);
        };
        video.onerror = () => reject(new Error('Could not read video metadata'));
        video.src = URL.createObjectURL(file);
    });
}

// Renders the text watermark onto an offscreen canvas so ffmpeg only ever
// needs its `overlay` filter (no font files to bundle/fetch for `drawtext`).
function renderTextWatermarkPng(text, fontSize, color, opacityPct) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `bold ${fontSize}px sans-serif`;
    const metrics = ctx.measureText(text);
    canvas.width = Math.ceil(metrics.width) + 8;
    canvas.height = Math.ceil(fontSize * 1.4);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = color;
    ctx.globalAlpha = opacityPct / 100;
    ctx.textBaseline = 'top';
    ctx.fillText(text, 4, 0);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export default function VideoWatermarkTool() {
    const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: [], maxSize: MAX_SIZE });
    const [mode, setMode] = useState('text'); // 'text' | 'image'
    const [text, setText] = useState('© Your Brand');
    const [fontSize, setFontSize] = useState(36);
    const [color, setColor] = useState('#ffffff');
    const [opacity, setOpacity] = useState(80);
    const [logoUrl, setLogoUrl] = useState('');
    const [logoFile, setLogoFile] = useState(null);
    const [logoScalePct, setLogoScalePct] = useState(15);
    const [position, setPosition] = useState('bottom-right');
    const [margin, setMargin] = useState(20);
    const [stage, setStage] = useState('idle'); // idle | loading-core | converting | done
    const [progress, setProgress] = useState(0);
    const [resultUrl, setResultUrl] = useState('');
    const [processError, setProcessError] = useState(null);

    const ffmpegRef = useRef(null);
    const videoUrlRef = useRef('');

    const processFile = useCallback(
        (selected) => {
            if (!selected.type.startsWith('video/')) {
                setProcessError('Please upload a video file (MP4, MOV, WEBM, etc).');
                return;
            }
            handleFile(selected);
            videoUrlRef.current = URL.createObjectURL(selected);
            setResultUrl('');
            setProcessError(null);
            setStage('idle');
        },
        [handleFile]
    );

    const processLogo = useCallback((selected) => {
        setLogoFile(selected);
        const reader = new FileReader();
        reader.onload = () => setLogoUrl(reader.result);
        reader.readAsDataURL(selected);
    }, []);

    const getFFmpeg = async (onProgress) => {
        if (ffmpegRef.current) return ffmpegRef.current;
        const { FFmpeg } = await import('@ffmpeg/ffmpeg');
        const { toBlobURL } = await import('@ffmpeg/util');
        const ffmpeg = new FFmpeg();
        ffmpeg.on('progress', ({ progress: p }) => onProgress(Math.min(Math.round(p * 100), 100)));
        await ffmpeg.load({
            coreURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.js`, 'text/javascript'),
            wasmURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        ffmpegRef.current = ffmpeg;
        return ffmpeg;
    };

    const handleApply = useCallback(async () => {
        if (!file) return;
        if (mode === 'image' && !logoFile) {
            setProcessError('Upload a logo image first, or switch to text watermark.');
            return;
        }

        setProcessError(null);
        setResultUrl('');
        setProgress(0);

        try {
            setStage('loading-core');
            const ffmpeg = await getFFmpeg(setProgress);
            const { fetchFile } = await import('@ffmpeg/util');

            const { width: videoW } = await getVideoDimensions(file);

            let watermarkBlob;
            if (mode === 'text') {
                watermarkBlob = await renderTextWatermarkPng(text, fontSize, color, opacity);
            } else {
                // Bake logo opacity into the PNG itself via canvas, since scaling to
                // an exact pixel width (relative to the video) also happens here.
                const img = await new Promise((resolve, reject) => {
                    const el = new Image();
                    el.onload = () => resolve(el);
                    el.onerror = reject;
                    el.src = logoUrl;
                });
                const targetW = Math.round(videoW * (logoScalePct / 100));
                const targetH = Math.round(targetW * (img.naturalHeight / img.naturalWidth));
                const canvas = document.createElement('canvas');
                canvas.width = targetW;
                canvas.height = targetH;
                const ctx = canvas.getContext('2d');
                ctx.globalAlpha = opacity / 100;
                ctx.drawImage(img, 0, 0, targetW, targetH);
                watermarkBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
            }

            setStage('converting');
            setProgress(0);

            const inputName = `input${file.name.match(/\.[a-zA-Z0-9]+$/)?.[0] || '.mp4'}`;
            await ffmpeg.writeFile(inputName, await fetchFile(file));
            await ffmpeg.writeFile('watermark.png', await fetchFile(watermarkBlob));

            const { x, y } = getOverlayExpr(position, margin);
            await ffmpeg.exec([
                '-i', inputName,
                '-i', 'watermark.png',
                '-filter_complex', `overlay=${x}:${y}`,
                '-codec:a', 'copy',
                'output.mp4',
            ]);

            const data = await ffmpeg.readFile('output.mp4');
            const blob = new Blob([data.buffer], { type: 'video/mp4' });
            setResultUrl(URL.createObjectURL(blob));
            setStage('done');
        } catch (err) {
            console.error('Video watermarking failed:', err);
            setProcessError(`Failed: ${err?.message || 'unknown error'}. Try a different file.`);
            setStage('idle');
        }
    }, [file, mode, text, fontSize, color, opacity, logoFile, logoUrl, logoScalePct, position, margin]);

    const handleDownload = () => {
        if (!resultUrl) return;
        const a = document.createElement('a');
        a.href = resultUrl;
        a.download = 'watermarked.mp4';
        document.body.appendChild(a);
        a.click();
        a.remove();
    };

    const handleReset = () => {
        resetUpload();
        setResultUrl('');
        setProcessError(null);
        setStage('idle');
        setProgress(0);
        setLogoUrl('');
        setLogoFile(null);
    };

    const isBusy = stage === 'loading-core' || stage === 'converting';

    return (
        <div>
            {!file && <DragDropZone onFile={processFile} accept="video/*" hint="MP4, MOV, WEBM, MKV — your own video files" />}
            {(error || processError) && <p className="mt-3 text-sm text-red-600 font-body">{error || processError}</p>}

            {file && (
                <>
                    <div className="rounded-lg border border-line bg-surface p-4">
                        <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                        <p className="text-xs text-ink/50 font-mono">{formatBytes(file.size)}</p>
                    </div>

                    {/* Live preview: DOM overlay approximates where the watermark will land */}
                    <div className="relative mt-4 overflow-hidden rounded-md border border-line bg-black">
                        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                        <video src={videoUrlRef.current} controls className="w-full" />
                        <div className={`pointer-events-none absolute inset-0 flex ${POSITION_FLEX_CLASSES[position]}`} style={{ padding: margin }}>
                            {mode === 'text' ? (
                                <span style={{ color, opacity: opacity / 100, fontSize: Math.max(fontSize / 2, 12), fontWeight: 'bold' }}>{text}</span>
                            ) : logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={logoUrl} alt="" style={{ opacity: opacity / 100, width: `${logoScalePct}%` }} />
                            ) : null}
                        </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                        <button type="button" onClick={() => setMode('text')} className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === 'text' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>Text watermark</button>
                        <button type="button" onClick={() => setMode('image')} className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === 'image' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>Logo watermark</button>
                    </div>

                    {mode === 'text' ? (
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className={labelClass} htmlFor="vwm-text">Watermark text</label>
                                <input id="vwm-text" value={text} onChange={(e) => setText(e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="vwm-size">Font size</label>
                                <input id="vwm-size" type="range" min="16" max="120" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-accent" />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="vwm-color">Color</label>
                                <input id="vwm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-full rounded-md border border-line bg-surface p-1" />
                            </div>
                        </div>
                    ) : (
                        <div className="mt-4">
                            <label className={labelClass}>Logo image</label>
                            {!logoUrl ? (
                                <DragDropZone onFile={processLogo} accept="image/*" hint="PNG with transparency works best" />
                            ) : (
                                <div className="flex items-center gap-3">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={logoUrl} alt="Logo preview" className="h-14 w-14 rounded-md border border-line bg-white object-contain p-1" />
                                    <button type="button" onClick={() => { setLogoUrl(''); setLogoFile(null); }} className="text-sm text-ink/50 hover:text-red-600 transition-colors">Remove logo</button>
                                </div>
                            )}
                            {logoUrl && (
                                <div className="mt-3">
                                    <label className={labelClass}><span>Logo size (% of video width)</span> <span>{logoScalePct}%</span></label>
                                    <input type="range" min="5" max="50" value={logoScalePct} onChange={(e) => setLogoScalePct(Number(e.target.value))} className="w-full accent-accent" />
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}><span>Opacity</span> <span>{opacity}%</span></label>
                            <input type="range" min="10" max="100" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-accent" />
                        </div>
                        <div>
                            <label className={labelClass}><span>Margin from edge</span> <span>{margin}px</span></label>
                            <input type="range" min="0" max="100" value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full accent-accent" />
                        </div>
                    </div>

                    <div className="mt-4">
                        <p className={labelClass}>Position</p>
                        <div className="grid w-40 grid-cols-3 gap-1.5">
                            {POSITIONS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setPosition(p.id)}
                                    title={p.label}
                                    className={`h-11 rounded-md border transition-colors ${position === p.id ? 'border-accent bg-accent-light' : 'border-line hover:border-accent'}`}
                                >
                                    <span className={`mx-auto block h-2 w-2 rounded-full ${position === p.id ? 'bg-accent' : 'bg-ink/30'}`} />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-5">
                        <button
                            type="button"
                            onClick={handleApply}
                            disabled={isBusy}
                            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {stage === 'loading-core' && 'Loading converter…'}
                            {stage === 'converting' && `Applying watermark… ${progress}%`}
                            {(stage === 'idle' || stage === 'done') && 'Apply watermark'}
                        </button>
                    </div>

                    <p className="mt-3 text-xs text-ink/40 font-mono">
                        First run downloads a ~30MB converter engine to your browser (cached after that) — your video is never uploaded.
                    </p>

                    {resultUrl && (
                        <div className="mt-4 rounded-lg border border-line bg-surface p-4">
                            <p className="mb-2 text-xs font-mono uppercase text-ink/40">Result</p>
                            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                            <video src={resultUrl} controls className="w-full rounded-md" />
                            <div className="mt-3">
                                <DownloadButton onDownload={handleDownload} label="Download watermarked video" />
                            </div>
                        </div>
                    )}

                    <div className="mt-4">
                        <ResetButton onReset={handleReset} label="Start over" />
                    </div>
                </>
            )}
        </div>
    );
}