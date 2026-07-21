'use client';
import { useState, useCallback, useRef, useEffect } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { IMAGE_MIME_TYPES } from '@/utils/mimeTypes';
import { POSITIONS, getCanvasPosition } from '@/utils/watermarkPosition';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

export default function ImageWatermarkTool() {
    const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: IMAGE_MIME_TYPES });
    const [imageUrl, setImageUrl] = useState('');
    const [mode, setMode] = useState('text'); // 'text' | 'image'
    const [text, setText] = useState('© Your Brand');
    const [fontSize, setFontSize] = useState(32);
    const [color, setColor] = useState('#ffffff');
    const [opacity, setOpacity] = useState(80);
    const [logoUrl, setLogoUrl] = useState('');
    const [logoScale, setLogoScale] = useState(20); // % of base image width
    const [position, setPosition] = useState('bottom-right');
    const [margin, setMargin] = useState(20);

    const canvasRef = useRef(null);
    const baseImgRef = useRef(null);
    const logoImgRef = useRef(null);

    const processFile = useCallback(
        (selected) => {
            handleFile(selected);
            const reader = new FileReader();
            reader.onload = () => setImageUrl(reader.result);
            reader.readAsDataURL(selected);
        },
        [handleFile]
    );

    const processLogo = useCallback((selected) => {
        const reader = new FileReader();
        reader.onload = () => setLogoUrl(reader.result);
        reader.readAsDataURL(selected);
    }, []);

    const render = useCallback(() => {
        const canvas = canvasRef.current;
        const baseImg = baseImgRef.current;
        if (!canvas || !baseImg || !baseImg.complete) return;

        canvas.width = baseImg.naturalWidth;
        canvas.height = baseImg.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(baseImg, 0, 0);

        ctx.globalAlpha = opacity / 100;

        if (mode === 'text' && text.trim()) {
            ctx.font = `bold ${fontSize}px sans-serif`;
            ctx.fillStyle = color;
            ctx.textBaseline = 'top';
            const metrics = ctx.measureText(text);
            const wmW = metrics.width;
            const wmH = fontSize * 1.2;
            const { x, y } = getCanvasPosition(position, canvas.width, canvas.height, wmW, wmH, margin);
            ctx.fillText(text, x, y);
        } else if (mode === 'image' && logoImgRef.current?.complete && logoImgRef.current.naturalWidth) {
            const logoImg = logoImgRef.current;
            const wmW = canvas.width * (logoScale / 100);
            const wmH = wmW * (logoImg.naturalHeight / logoImg.naturalWidth);
            const { x, y } = getCanvasPosition(position, canvas.width, canvas.height, wmW, wmH, margin);
            ctx.drawImage(logoImg, x, y, wmW, wmH);
        }

        ctx.globalAlpha = 1;
    }, [mode, text, fontSize, color, opacity, logoScale, position, margin]);

    useEffect(() => {
        render();
    }, [render, imageUrl, logoUrl]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'watermarked.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
    };

    const handleReset = () => {
        resetUpload();
        setImageUrl('');
        setLogoUrl('');
        setText('© Your Brand');
        setPosition('bottom-right');
    };

    return (
        <div>
            {!file && <DragDropZone onFile={processFile} accept="image/*" hint="PNG, JPG or WEBP" />}
            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            {file && (
                <>
                    {/* Hidden source images that drive the canvas render */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {imageUrl && <img ref={baseImgRef} src={imageUrl} alt="" className="hidden" onLoad={render} />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {logoUrl && <img ref={logoImgRef} src={logoUrl} alt="" className="hidden" onLoad={render} />}

                    <div className="overflow-hidden rounded-md border border-line bg-white">
                        <canvas ref={canvasRef} className="w-full" />
                    </div>

                    <div className="mt-4 flex gap-2">
                        <button type="button" onClick={() => setMode('text')} className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === 'text' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>Text watermark</button>
                        <button type="button" onClick={() => setMode('image')} className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === 'image' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>Logo watermark</button>
                    </div>

                    {mode === 'text' ? (
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className={labelClass} htmlFor="wm-text">Watermark text</label>
                                <input id="wm-text" value={text} onChange={(e) => setText(e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="wm-size">Font size</label>
                                <input id="wm-size" type="range" min="12" max="120" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-accent" />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="wm-color">Color</label>
                                <input id="wm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-full rounded-md border border-line bg-surface p-1" />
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
                                    <button type="button" onClick={() => setLogoUrl('')} className="text-sm text-ink/50 hover:text-red-600 transition-colors">Remove logo</button>
                                </div>
                            )}
                            {logoUrl && (
                                <div className="mt-3">
                                    <label className={labelClass} htmlFor="wm-logo-scale">Logo size (% of image width)</label>
                                    <input id="wm-logo-scale" type="range" min="5" max="50" value={logoScale} onChange={(e) => setLogoScale(Number(e.target.value))} className="w-full accent-accent" />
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

                    <div className="mt-5 flex gap-2">
                        <DownloadButton onDownload={handleDownload} label="Download watermarked image" />
                        <ResetButton onReset={handleReset} label="Start over" />
                    </div>
                </>
            )}
        </div>
    );
}