'use client';
import { useEffect, useRef, useState } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';

const FORMATS = ['CODE128', 'EAN13', 'EAN8', 'UPC', 'CODE39'];

export default function BarcodeGeneratorTool() {
    const [value, setValue] = useState('123456789012');
    const [format, setFormat] = useState('CODE128');
    const [error, setError] = useState(null);
    const canvasRef = useRef(null);
    const { downloadAsDataUrl } = useDownload();

    useEffect(() => {
        let cancelled = false;

        async function render() {
            if (!value.trim() || !canvasRef.current) return;
            try {
                // Client-only library — dynamically imported to keep it out of the server bundle.
                const JsBarcode = (await import('jsbarcode')).default;
                if (cancelled) return;
                JsBarcode(canvasRef.current, value, {
                    format,
                    width: 2,
                    height: 100,
                    displayValue: true,
                    background: '#FFFFFF',
                    lineColor: '#14181C',
                });
                setError(null);
            } catch (err) {
                setError(`That value isn't valid for ${format}. Check the digit count and try again.`);
            }
        }

        render();
        return () => {
            cancelled = true;
        };
    }, [value, format]);

    const handleDownload = () => {
        if (!canvasRef.current) return;
        downloadAsDataUrl(canvasRef.current.toDataURL('image/png'), `barcode-${format.toLowerCase()}.png`);
    };

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <label htmlFor="barcode-value" className="block text-sm font-medium text-ink mb-2 font-body">
                        Value to encode
                    </label>
                    <input
                        id="barcode-value"
                        type="text"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder="e.g. 123456789012"
                        className="w-full rounded-md border border-line bg-surface p-2.5 font-mono text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                </div>

                <div>
                    <label htmlFor="barcode-format" className="block text-sm font-medium text-ink mb-2 font-body">
                        Format
                    </label>
                    <select
                        id="barcode-format"
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                        className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                        {FORMATS.map((f) => (
                            <option key={f} value={f}>{f}</option>
                        ))}
                    </select>
                </div>
            </div>

            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            <ResultPanel
                title="Barcode"
                actions={<DownloadButton onDownload={handleDownload} label="Download PNG" />}
            >
                <div className="flex justify-center rounded-md border border-line bg-white p-4 overflow-x-auto">
                    <canvas ref={canvasRef} />
                </div>
            </ResultPanel>

            <div className="mt-4">
                <ResetButton onReset={() => { setValue(''); setFormat('CODE128'); canvasRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height); }} label="Clear" />
            </div>
        </div>
    );
}