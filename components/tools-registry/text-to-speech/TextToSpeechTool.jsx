'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import ResetButton from '@/components/tool/ResetButton';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';

const DEFAULT_TEXT = 'Welcome to ToolsForce — paste any text and hear it read aloud.';

export default function TextToSpeechTool() {
    const { voices, speaking, paused, supported, speak, pause, resume, stop } = useSpeechSynthesis();
    const [text, setText] = useState(DEFAULT_TEXT);
    const [voiceURI, setVoiceURI] = useState('');
    const [rate, setRate] = useState(1);
    const [pitch, setPitch] = useState(1);

    const selectedVoice = useMemo(
        () => voices.find((v) => v.voiceURI === voiceURI) || voices[0],
        [voices, voiceURI]
    );

    const handlePlay = () => {
        speak(text, { voice: selectedVoice, rate, pitch });
    };

    if (!supported) {
        return (
            <p className="text-sm text-red-600 font-body">
                Your browser doesn&apos;t support speech synthesis. Try Chrome, Edge or Safari.
            </p>
        );
    }

    return (
        <div>
            <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="tts-text">
                Text to read aloud
            </label>
            <textarea
                id="tts-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                className="w-full resize-none rounded-md border border-line bg-surface p-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                    <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="tts-voice">
                        Voice
                    </label>
                    <select
                        id="tts-voice"
                        value={voiceURI}
                        onChange={(e) => setVoiceURI(e.target.value)}
                        className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                        <option value="">Default</option>
                        {voices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="flex justify-between text-xs font-mono uppercase tracking-wide text-ink/40 mb-1">
                        <span>Speed</span>
                        <span>{rate.toFixed(1)}x</span>
                    </label>
                    <input
                        type="range"
                        min="0.5"
                        max="2"
                        step="0.1"
                        value={rate}
                        onChange={(e) => setRate(Number(e.target.value))}
                        className="w-full accent-accent"
                    />
                </div>

                <div>
                    <label className="flex justify-between text-xs font-mono uppercase tracking-wide text-ink/40 mb-1">
                        <span>Pitch</span>
                        <span>{pitch.toFixed(1)}</span>
                    </label>
                    <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={pitch}
                        onChange={(e) => setPitch(Number(e.target.value))}
                        className="w-full accent-accent"
                    />
                </div>
            </div>

            <ResultPanel title="Playback">
                <div className="flex flex-wrap gap-2">
                    {!speaking && (
                        <button
                            type="button"
                            onClick={handlePlay}
                            disabled={!text.trim()}
                            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            ▶ Play
                        </button>
                    )}
                    {speaking && !paused && (
                        <button
                            type="button"
                            onClick={pause}
                            className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:border-accent transition-colors"
                        >
                            ⏸ Pause
                        </button>
                    )}
                    {speaking && paused && (
                        <button
                            type="button"
                            onClick={resume}
                            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
                        >
                            ▶ Resume
                        </button>
                    )}
                    {speaking && (
                        <button
                            type="button"
                            onClick={stop}
                            className="rounded-md px-4 py-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
                        >
                            ■ Stop
                        </button>
                    )}
                </div>
            </ResultPanel>

            <div className="mt-4">
                <ResetButton
                    onReset={() => {
                        stop();
                        setText('');
                    }}
                    label="Clear text"
                />
            </div>
        </div>
    );
}