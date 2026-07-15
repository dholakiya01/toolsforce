'use client';
import { useState, useRef, useCallback, useEffect } from 'react';

// Wraps the browser's built-in SpeechRecognition API (webkitSpeechRecognition
// in Chrome/Edge) — no server, no audio upload from this tool.
export function useSpeechRecognition({ lang = 'en-US', continuous = true, interimResults = true } = {}) {
    const [supported, setSupported] = useState(true);
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [error, setError] = useState(null);
    const recognitionRef = useRef(null);

    useEffect(() => {
        const SpeechRecognitionClass =
            typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

        if (!SpeechRecognitionClass) {
            setSupported(false);
            return undefined;
        }

        const recognition = new SpeechRecognitionClass();
        recognition.lang = lang;
        recognition.continuous = continuous;
        recognition.interimResults = interimResults;

        recognition.onresult = (event) => {
            let finalChunk = '';
            let interimChunk = '';
            for (let i = event.resultIndex; i < event.results.length; i += 1) {
                const chunk = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalChunk += chunk;
                } else {
                    interimChunk += chunk;
                }
            }
            if (finalChunk) setTranscript((prev) => `${prev}${finalChunk} `);
            setInterimTranscript(interimChunk);
        };

        recognition.onerror = (event) => {
            setError(event.error || 'Speech recognition error');
            setListening(false);
        };

        recognition.onend = () => {
            setListening(false);
            setInterimTranscript('');
        };

        recognitionRef.current = recognition;

        return () => {
            recognition.onresult = null;
            recognition.onerror = null;
            recognition.onend = null;
            recognition.stop();
        };
    }, [lang, continuous, interimResults]);

    const start = useCallback(() => {
        if (!recognitionRef.current) return;
        setError(null);
        try {
            recognitionRef.current.start();
            setListening(true);
        } catch {
            // Already running — ignore the duplicate start() call.
        }
    }, []);

    const stop = useCallback(() => {
        recognitionRef.current?.stop();
        setListening(false);
    }, []);

    const reset = useCallback(() => {
        setTranscript('');
        setInterimTranscript('');
    }, []);

    return { supported, listening, transcript, interimTranscript, error, start, stop, reset };
}