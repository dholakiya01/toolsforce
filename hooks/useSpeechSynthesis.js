'use client';
import { useState, useEffect, useCallback, useRef } from 'react';

// Wraps the browser's built-in SpeechSynthesis API — no server, no API key.
export function useSpeechSynthesis() {
    const [voices, setVoices] = useState([]);
    const [speaking, setSpeaking] = useState(false);
    const [paused, setPaused] = useState(false);
    const [supported, setSupported] = useState(true);
    const utteranceRef = useRef(null);

    useEffect(() => {
        if (typeof window === 'undefined' || !window.speechSynthesis) {
            setSupported(false);
            return undefined;
        }

        const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
        loadVoices();
        // Voices load asynchronously in most browsers.
        window.speechSynthesis.onvoiceschanged = loadVoices;

        return () => {
            window.speechSynthesis.onvoiceschanged = null;
        };
    }, []);

    const speak = useCallback(
        (text, { voice, rate = 1, pitch = 1, volume = 1 } = {}) => {
            if (!supported || !text.trim()) return;
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            if (voice) utterance.voice = voice;
            utterance.rate = rate;
            utterance.pitch = pitch;
            utterance.volume = volume;

            utterance.onstart = () => {
                setSpeaking(true);
                setPaused(false);
            };
            utterance.onend = () => {
                setSpeaking(false);
                setPaused(false);
            };
            utterance.onerror = () => {
                setSpeaking(false);
                setPaused(false);
            };

            utteranceRef.current = utterance;
            window.speechSynthesis.speak(utterance);
        },
        [supported]
    );

    const pause = useCallback(() => {
        if (!supported) return;
        window.speechSynthesis.pause();
        setPaused(true);
    }, [supported]);

    const resume = useCallback(() => {
        if (!supported) return;
        window.speechSynthesis.resume();
        setPaused(false);
    }, [supported]);

    const stop = useCallback(() => {
        if (!supported) return;
        window.speechSynthesis.cancel();
        setSpeaking(false);
        setPaused(false);
    }, [supported]);

    return { voices, speaking, paused, supported, speak, pause, resume, stop };
}