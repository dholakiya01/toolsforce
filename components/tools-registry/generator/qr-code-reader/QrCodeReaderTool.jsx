'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import CopyButton from '@/components/tool/CopyButton';
import ResultPanel from '@/components/tool/ResultPanel';
import ResetButton from '@/components/tool/ResetButton';

const isProbablyUrl = (text) => /^https?:\/\//i.test(text.trim());

export default function QrCodeReaderTool() {
    const [mode, setMode] = useState('camera'); // 'camera' | 'upload'
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState('');
    const [error, setError] = useState(null);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const rafRef = useRef(null);
    const jsQRRef = useRef(null);

    const stopCamera = useCallback(() => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setScanning(false);
    }, []);

    const scanFrame = useCallback(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
            rafRef.current = requestAnimationFrame(scanFrame);
            return;
        }
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQRRef.current(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });

        if (code && code.data) {
            setResult(code.data);
            stopCamera();
            return;
        }
        rafRef.current = requestAnimationFrame(scanFrame);
    }, [stopCamera]);

    const startCamera = useCallback(async () => {
        setError(null);
        setResult('');
        try {
            if (!jsQRRef.current) {
                jsQRRef.current = (await import('jsqr')).default;
            }
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setScanning(true);
            rafRef.current = requestAnimationFrame(scanFrame);
        } catch {
            setError('Could not access the camera — check permissions, or switch to Upload Image instead.');
        }
    }, [scanFrame]);

    useEffect(() => stopCamera, [stopCamera]);

    const handleModeChange = (next) => {
        stopCamera();
        setMode(next);
        setResult('');
        setError(null);
    };

    const processUploadedImage = useCallback(async (file) => {
        setError(null);
        setResult('');
        try {
            if (!jsQRRef.current) {
                jsQRRef.current = (await import('jsqr')).default;
            }
            const dataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            const img = await new Promise((resolve, reject) => {
                const el = new Image();
                el.onload = () => resolve(el);
                el.onerror = reject;
                el.src = dataUrl;
            });
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQRRef.current(imageData.data, imageData.width, imageData.height);
            if (code && code.data) {
                setResult(code.data);
            } else {
                setError('No QR code found in that image — try a clearer or larger scan.');
            }
        } catch {
            setError('Could not read that image.');
        }
    }, []);

    const handleReset = () => {
        setResult('');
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
                            <div className="h-40 w-40 rounded-lg border-2 border-white/80" />
                        </div>
                        <button
                            type="button"
                            onClick={stopCamera}
                            className="absolute bottom-3 right-3 rounded-md bg-black/60 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/80 transition-colors"
                        >
                            Stop
                        </button>
                    </div>
                    <canvas ref={canvasRef} className="hidden" />
                </div>
            )}

            {mode === 'upload' && !result && (
                <div className="mt-4">
                    <DragDropZone onFile={processUploadedImage} accept="image/*" hint="PNG, JPG or a screenshot containing a QR code" />
                </div>
            )}

            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            {result && (
                <>
                    <ResultPanel title="Scanned result" actions={<CopyButton text={result} />}>
                        <p className="break-all rounded-md bg-base p-3 font-mono text-sm text-ink">{result}</p>
                        {isProbablyUrl(result) && (
                            <a
                                href={result}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-block text-sm text-accent hover:underline"
                            >
                                Open link →
                            </a>
                        )}
                    </ResultPanel>
                    <div className="mt-4">
                        <ResetButton onReset={handleReset} label="Scan another" />
                    </div>
                </>
            )}

            <p className="mt-3 text-xs text-ink/40 font-mono">
                Everything runs in your browser — the camera feed and any uploaded image are never sent anywhere.
            </p>
        </div>
    );
}