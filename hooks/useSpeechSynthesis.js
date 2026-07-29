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


    function splitText(text, size = 200) {
        const parts = [];

        while (text.length > size) {
            let idx = text.lastIndexOf(" ", size);
            if (idx === -1) idx = size;
            parts.push(text.slice(0, idx));
            text = text.slice(idx).trim();
        }

        if (text.length) parts.push(text);

        return parts;
    }

    const speak = useCallback(
        (text, { voice, rate = 1, pitch = 1, volume = 1 } = {}) => {
            if (!supported || !text.trim()) return;
            window.speechSynthesis.cancel();

            const cleanText = text
                .replace(/[#*_`>-]/g, "")
                .replace(/\n+/g, ". ")
                .trim();

            const chunks = splitText(cleanText, 800);

            console.log(cleanText.length, "console.log(text.length);//");
            // return

            chunks.forEach(chunk => {
                const utterance = new SpeechSynthesisUtterance(chunk);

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
                utterance.onerror = (e) => {
                    console.log(e.error, "error in tts");
                    setSpeaking(false);
                    setPaused(false);
                };

                window.speechSynthesis.speak(utterance);
                // setTimeout(() => {
                //     window.speechSynthesis.speak(utterance);
                // }, 100);
            });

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