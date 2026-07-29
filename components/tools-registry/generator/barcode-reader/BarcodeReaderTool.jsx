'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import CopyButton from '@/components/tool/CopyButton';
import ResultPanel from '@/components/tool/ResultPanel';
import ResetButton from '@/components/tool/ResetButton';

export default function BarcodeReaderTool() {
    const [mode, setMode] = useState('camera'); // 'camera' | 'upload'
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState('');
    const [format, setFormat] = useState('');
    const [error, setError] = useState(null);

    const videoRef = useRef(null);
    const readerRef = useRef(null);
    const barcodeFormatRef = useRef(null);

    const stopCamera = useCallback(() => {
        if (readerRef.current) {
            readerRef.current.reset();
        }
        setScanning(false);
    }, []);

    useEffect(() => stopCamera, [stopCamera]);

    const getReader = useCallback(async () => {
        if (!readerRef.current) {
            const { BrowserMultiFormatReader, BarcodeFormat } = await import('@zxing/library');
            readerRef.current = new BrowserMultiFormatReader();
            barcodeFormatRef.current = BarcodeFormat;
        }
        return readerRef.current;
    }, []);

    const startCamera = useCallback(async () => {
        setError(null);
        setResult('');
        setFormat('');
        try {
            const reader = await getReader();
            setScanning(true);
            reader.decodeFromVideoDevice(undefined, videoRef.current, (res) => {
                if (res) {
                    setResult(res.getText());
                    setFormat(barcodeFormatRef.current[res.getBarcodeFormat()] || '');
                    stopCamera();
                }
                // A "NotFoundException" fires continuously while no barcode is in
                // frame yet — that's expected and not an error, so it's ignored here.
            });
        } catch {
            setError('Could not access the camera — check permissions, or switch to Upload Image instead.');
            setScanning(false);
        }
    }, [getReader, stopCamera]);

    const handleModeChange = (next) => {
        stopCamera();
        setMode(next);
        setResult('');
        setError(null);
    };

    const processUploadedImage = useCallback(
        async (file) => {
            setError(null);
            setResult('');
            setFormat('');
            try {
                const reader = await getReader();
                const dataUrl = await new Promise((resolve, reject) => {
                    const fr = new FileReader();
                    fr.onload = () => resolve(fr.result);
                    fr.onerror = reject;
                    fr.readAsDataURL(file);
                });
                const res = await reader.decodeFromImageUrl(dataUrl);
                setResult(res.getText());
                setFormat(barcodeFormatRef.current[res.getBarcodeFormat()] || '');
            } catch {
                setError('No barcode found in that image — try a clearer or larger scan.');
            }
        },
        [getReader]
    );

    const handleReset = () => {
        setResult('');
        setFormat('');
        setError(null);
        if (mode === 'camera') startCamera();
    };

    return (
        <div>
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() => handleModeChange('camera')}
                    className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === 'camera' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
                >
                    Use Camera
                </button>
                <button
                    type="button"
                    onClick={() => handleModeChange('upload')}
                    className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === 'upload' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
                >
                    Upload Image
                </button>
            </div>

            {mode === 'camera' && (
                <div className="mt-4">
                    {!scanning && !result && (
                        <button type="button" onClick={startCamera} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
                            Start scanning
                        </button>
                    )}

                    <div className={`relative mt-3 overflow-hidden rounded-lg border border-line bg-black ${scanning ? '' : 'hidden'}`}>
                        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                        <video ref={videoRef} playsInline muted className="w-full" />
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="h-24 w-64 rounded-md border-2 border-white/80" />
                        </div>
                        <button
                            type="button"
                            onClick={stopCamera}
                            className="absolute bottom-3 right-3 rounded-md bg-black/60 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/80 transition-colors"
                        >
                            Stop
                        </button>
                    </div>
                </div>
            )}

            {mode === 'upload' && !result && (
                <div className="mt-4">
                    <DragDropZone onFile={processUploadedImage} accept="image/*" hint="PNG, JPG or a photo containing a barcode" />
                </div>
            )}

            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            {result && (
                <>
                    <ResultPanel title={format ? `Scanned result (${format})` : 'Scanned result'} actions={<CopyButton text={result} />}>
                        <p className="break-all rounded-md bg-base p-3 font-mono text-sm text-ink">{result}</p>
                    </ResultPanel>
                    <div className="mt-4">
                        <ResetButton onReset={handleReset} label="Scan another" />
                    </div>
                </>
            )}

            <p className="mt-3 text-xs text-ink/40 font-mono">
                Supports CODE128, EAN-13/8, UPC, CODE39 and more. Everything runs in your browser — nothing is uploaded.
            </p>
        </div>
    );
}