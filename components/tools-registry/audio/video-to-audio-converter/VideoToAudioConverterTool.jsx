'use client';
import { useState, useCallback, useRef } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { formatBytes } from '@/utils/formatting';

const FORMATS = {
    mp3: { ext: 'mp3', codec: 'libmp3lame', mime: 'audio/mpeg', label: 'MP3' },
    wav: { ext: 'wav', codec: 'pcm_s16le', mime: 'audio/wav', label: 'WAV' },
};

const CORE_BASE_URL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
const MAX_SIZE = 500 * 1024 * 1024; // 500MB — generous for local video files

export default function VideoToAudioConverterTool() {
    const { file, error, handleFile, reset: resetUpload } = useFileUpload({ allowedTypes: [], maxSize: MAX_SIZE });
    const [format, setFormat] = useState('mp3');
    const [stage, setStage] = useState('idle'); // idle | loading-core | converting | done
    const [progress, setProgress] = useState(0);
    const [resultUrl, setResultUrl] = useState('');
    const [processError, setProcessError] = useState(null);
    const ffmpegRef = useRef(null);

    const processFile = useCallback(
        (selected) => {
            if (!selected.type.startsWith('video/')) {
                setProcessError('Please upload a video file (MP4, MOV, WEBM, etc).');
                return;
            }
            handleFile(selected);
            setResultUrl('');
            setProcessError(null);
            setStage('idle');
        },
        [handleFile]
    );

    const getFFmpeg = async (onProgress) => {
        if (ffmpegRef.current) return ffmpegRef.current;
        // Client-only WASM converter — dynamically imported so it never touches
        // the server bundle. The core engine is fetched once and cached by the
        // browser after that.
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

    const handleConvert = useCallback(async () => {
        if (!file) return;
        setProcessError(null);
        setResultUrl('');
        setProgress(0);

        try {
            setStage('loading-core');
            const ffmpeg = await getFFmpeg(setProgress);

            setStage('converting');
            setProgress(0);
            const { fetchFile } = await import('@ffmpeg/util');
            const inputName = `input${file.name.match(/\.[a-zA-Z0-9]+$/)?.[0] || '.mp4'}`;
            const outputName = `output.${FORMATS[format].ext}`;

            await ffmpeg.writeFile(inputName, await fetchFile(file));
            await ffmpeg.exec(['-i', inputName, '-vn', '-acodec', FORMATS[format].codec, outputName]);
            const data = await ffmpeg.readFile(outputName);
            const blob = new Blob([data.buffer], { type: FORMATS[format].mime });

            setResultUrl(URL.createObjectURL(blob));
            setStage('done');
        } catch (err) {
            console.log(err, "error.");

            setProcessError('Conversion failed — try a different file or format.');
            setStage('idle');
        }
    }, [file, format]);

    const handleDownload = () => {
        if (!resultUrl) return;
        const a = document.createElement('a');
        a.href = resultUrl;
        a.download = `audio.${FORMATS[format].ext}`;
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

                    <div className="mt-4">
                        <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="out-format">
                            Output format
                        </label>
                        <select
                            id="out-format"
                            value={format}
                            onChange={(e) => setFormat(e.target.value)}
                            disabled={isBusy}
                            className="rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-50"
                        >
                            {Object.entries(FORMATS).map(([key, f]) => (
                                <option key={key} value={key}>{f.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={handleConvert}
                            disabled={isBusy}
                            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {stage === 'loading-core' && 'Loading converter…'}
                            {stage === 'converting' && `Converting… ${progress}%`}
                            {(stage === 'idle' || stage === 'done') && `Convert to ${FORMATS[format].label}`}
                        </button>
                    </div>

                    <p className="mt-3 text-xs text-ink/40 font-mono">
                        First conversion downloads a ~30MB converter engine to your browser (cached after that) — your video is never uploaded.
                    </p>

                    {resultUrl && (
                        <div className="mt-4 rounded-lg border border-line bg-surface p-4">
                            <p className="mb-2 text-xs font-mono uppercase text-ink/40">Result</p>
                            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                            <audio controls src={resultUrl} className="w-full" />
                            <div className="mt-3">
                                <DownloadButton onDownload={handleDownload} label={`Download ${FORMATS[format].label}`} />
                            </div>
                        </div>
                    )}

                    <div className="mt-4">
                        <ResetButton onReset={handleReset} label="Convert another file" />
                    </div>
                </>
            )}
        </div>
    );
}