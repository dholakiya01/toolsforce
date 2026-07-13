'use client';
import { useEffect, useRef, useState } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';

const SIZE_OPTIONS = [256, 512, 1000];

export default function QrCodeGeneratorTool() {
    const [text, setText] = useState('https://example.com');
    const [size, setSize] = useState(512);
    const [color, setColor] = useState('#14181C');
    const [error, setError] = useState(null);
    const canvasRef = useRef(null);
    const { downloadAsDataUrl } = useDownload();

    useEffect(() => {
        let cancelled = false;

        async function render() {
            if (!text.trim()) return;
            try {
                // Client-only library — dynamically imported so it never touches the server bundle.
                const QRCode = (await import('qrcode')).default;
                if (cancelled || !canvasRef.current) return;
                await QRCode.toCanvas(canvasRef.current, text, {
                    width: size,
                    margin: 2,
                    color: { dark: color, light: '#FFFFFF' },
                });
                setError(null);
            } catch (err) {
                setError('Could not generate a QR code for that input.');
            }
        }

        render();
        return () => {
            cancelled = true;
        };
    }, [text, size, color]);

    const handleDownload = () => {
        if (!canvasRef.current) return;
        downloadAsDataUrl(canvasRef.current.toDataURL('image/png'), 'qr-code.png');
    };

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="qr-text" className="block text-sm font-medium text-ink mb-2 font-body">
                        Text or URL to encode
                    </label>
                    <textarea
                        id="qr-text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={3}
                        placeholder="https://example.com or any text, Wi-Fi string, contact card…"
                        className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                </div>

                <div>
                    <label htmlFor="qr-size" className="block text-sm font-medium text-ink mb-2 font-body">
                        Size (px)
                    </label>
                    <select
                        id="qr-size"
                        value={size}
                        onChange={(e) => setSize(Number(e.target.value))}
                        className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                        {SIZE_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}×{s}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="qr-color" className="block text-sm font-medium text-ink mb-2 font-body">
                        Color
                    </label>
                    <input
                        id="qr-color"
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="h-10 w-full rounded-md border border-line bg-surface p-1"
                    />
                </div>
            </div>

            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            <ResultPanel
                title="QR code"
                actions={<DownloadButton onDownload={handleDownload} label="Download PNG" />}
            >
                <div className="flex justify-center rounded-md border border-line bg-white p-4">
                    <canvas ref={canvasRef} />
                </div>
            </ResultPanel>

            <div className="mt-4">
                <ResetButton onReset={() => { setText(''); setColor('#14181C'); setSize(512); }} label="Clear" />
            </div>
        </div>
    );
}