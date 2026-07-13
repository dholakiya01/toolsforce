'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';

const SIGNATURE_FONTS = [
    { label: 'Classic Script', value: "'Brush Script MT', 'Segoe Script', cursive" },
    { label: 'Elegant', value: "'Segoe Script', 'Bradley Hand', cursive" },
    { label: 'Handwritten', value: "'Lucida Handwriting', 'Comic Sans MS', cursive" },
    { label: 'Formal Serif', value: "'Times New Roman', serif" },
];

const CANVAS_WIDTH = 700;
const CANVAS_HEIGHT = 260;

export default function EsignatureGeneratorTool() {
    const [mode, setMode] = useState('draw'); // 'draw' | 'type'
    const [penColor, setPenColor] = useState('#14181C');
    const [hasDrawing, setHasDrawing] = useState(false);
    const [typedName, setTypedName] = useState('Your Name');
    const [font, setFont] = useState(SIGNATURE_FONTS[0].value);

    const canvasRef = useRef(null);
    const isDrawingRef = useRef(false);
    const lastPointRef = useRef(null);
    const { downloadAsDataUrl } = useDownload();

    // Prepare the draw canvas: transparent background, crisp on retina screens.
    useEffect(() => {
        if (mode !== 'draw' || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const ratio = window.devicePixelRatio || 1;
        canvas.width = CANVAS_WIDTH * ratio;
        canvas.height = CANVAS_HEIGHT * ratio;
        canvas.style.width = `${CANVAS_WIDTH}px`;
        canvas.style.height = `${CANVAS_HEIGHT}px`;
        ctx.scale(ratio, ratio);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }, [mode]);

    const getPoint = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const point = e.touches ? e.touches[0] : e;
        return { x: point.clientX - rect.left, y: point.clientY - rect.top };
    };

    const startDraw = useCallback((e) => {
        isDrawingRef.current = true;
        lastPointRef.current = getPoint(e);
    }, []);

    const draw = useCallback(
        (e) => {
            if (!isDrawingRef.current) return;
            e.preventDefault();
            const ctx = canvasRef.current.getContext('2d');
            const point = getPoint(e);
            ctx.strokeStyle = penColor;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
            ctx.lineTo(point.x, point.y);
            ctx.stroke();
            lastPointRef.current = point;
            setHasDrawing(true);
        },
        [penColor]
    );

    const stopDraw = useCallback(() => {
        isDrawingRef.current = false;
    }, []);

    const clearCanvas = useCallback(() => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        setHasDrawing(false);
    }, []);

    const handleDownloadDraw = () => {
        if (!canvasRef.current) return;
        downloadAsDataUrl(canvasRef.current.toDataURL('image/png'), 'signature.png');
    };

    const handleDownloadTyped = () => {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = CANVAS_WIDTH * 2;
        exportCanvas.height = CANVAS_HEIGHT * 2;
        const ctx = exportCanvas.getContext('2d');
        ctx.scale(2, 2);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = penColor;
        ctx.font = `56px ${font}`;
        ctx.fillText(typedName || 'Your Name', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        downloadAsDataUrl(exportCanvas.toDataURL('image/png'), 'signature.png');
    };

    return (
        <div>
            <div className="flex gap-2 border-b border-line">
                {['draw', 'type'].map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${mode === m ? 'border-accent text-accent' : 'border-transparent text-ink/50 hover:text-ink'
                            }`}
                    >
                        {m} signature
                    </button>
                ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
                    Color
                    <input
                        type="color"
                        value={penColor}
                        onChange={(e) => setPenColor(e.target.value)}
                        className="h-9 w-14 rounded-md border border-line"
                    />
                </label>

                {mode === 'type' && (
                    <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
                        Font
                        <select
                            value={font}
                            onChange={(e) => setFont(e.target.value)}
                            className="rounded-md border border-line bg-surface p-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                        >
                            {SIGNATURE_FONTS.map((f) => (
                                <option key={f.label} value={f.value}>{f.label}</option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            {mode === 'type' && (
                <input
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="Type your name"
                    className="mt-4 w-full max-w-md rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
            )}

            <ResultPanel
                title={mode === 'draw' ? 'Draw below' : 'Preview'}
                actions={
                    <DownloadButton
                        onDownload={mode === 'draw' ? handleDownloadDraw : handleDownloadTyped}
                        label="Download PNG"
                        disabled={mode === 'draw' && !hasDrawing}
                    />
                }
            >
                <div
                    className="rounded-md border border-line bg-[repeating-conic-gradient(#F0F1EF_0%_25%,white_0%_50%)] bg-[length:16px_16px] flex items-center justify-center overflow-hidden"
                    style={{ height: CANVAS_HEIGHT }}
                >
                    {mode === 'draw' ? (
                        <canvas
                            ref={canvasRef}
                            className="cursor-crosshair touch-none"
                            onMouseDown={startDraw}
                            onMouseMove={draw}
                            onMouseUp={stopDraw}
                            onMouseLeave={stopDraw}
                            onTouchStart={startDraw}
                            onTouchMove={draw}
                            onTouchEnd={stopDraw}
                        />
                    ) : (
                        <p
                            className="px-6 text-center break-all"
                            style={{ fontFamily: font, color: penColor, fontSize: '3rem', lineHeight: 1 }}
                        >
                            {typedName || 'Your Name'}
                        </p>
                    )}
                </div>
            </ResultPanel>

            <div className="mt-4">
                {mode === 'draw' ? (
                    <ResetButton onReset={clearCanvas} label="Clear signature" />
                ) : (
                    <ResetButton onReset={() => { setTypedName(''); setFont(SIGNATURE_FONTS[0].value); }} label="Clear" />
                )}
            </div>
        </div>
    );
}