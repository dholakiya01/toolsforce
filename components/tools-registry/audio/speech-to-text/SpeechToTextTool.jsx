'use client';
import { useState } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useDownload } from '@/hooks/useDownload';

const LANGUAGES = [
    { code: 'en-US', label: 'English (US)' },
    { code: 'en-GB', label: 'English (UK)' },
    { code: 'hi-IN', label: 'Hindi' },
    { code: 'es-ES', label: 'Spanish' },
    { code: 'fr-FR', label: 'French' },
    { code: 'de-DE', label: 'German' },
];

export default function SpeechToTextTool() {
    const [lang, setLang] = useState('en-US');
    const { supported, listening, transcript, interimTranscript, error, start, stop, reset } = useSpeechRecognition({ lang });
    const { downloadAsText } = useDownload();

    if (!supported) {
        return (
            <p className="text-sm text-red-600 font-body">
                Your browser doesn&apos;t support speech recognition. Try Chrome or Edge on desktop or Android.
            </p>
        );
    }

    return (
        <div>
            <div className="flex flex-wrap items-center gap-3">
                <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    disabled={listening}
                    className="rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-50"
                >
                    {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                </select>

                {!listening ? (
                    <button
                        type="button"
                        onClick={start}
                        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
                    >
                        ● Start listening
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={stop}
                        className="animate-pulse rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                    >
                        ■ Stop listening
                    </button>
                )}
            </div>

            {error && (
                <p className="mt-3 text-sm text-red-600 font-body">
                    Microphone error: {error}. Check mic permissions and try again.
                </p>
            )}

            <ResultPanel
                title="Transcript"
                actions={
                    <>
                        <CopyButton text={transcript} />
                        <DownloadButton onDownload={() => downloadAsText(transcript, 'transcript.txt')} disabled={!transcript} />
                    </>
                }
            >
                <p className="min-h-[8rem] whitespace-pre-wrap rounded-md bg-base p-3 text-sm text-ink">
                    {transcript}
                    <span className="text-ink/40">{interimTranscript}</span>
                    {!transcript && !interimTranscript && (
                        <span className="text-ink/40">Your speech will appear here…</span>
                    )}
                </p>
            </ResultPanel>

            <div className="mt-4">
                <ResetButton onReset={reset} label="Clear transcript" />
            </div>
        </div>
    );
}