'use client';
import { useState, useCallback, useEffect } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import ResetButton from '@/components/tool/ResetButton';

const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

// Uses the Web Crypto API (not Math.random) for cryptographically strong randomness.
function generatePassword(length, options) {
    const activeSets = Object.entries(options)
        .filter(([, enabled]) => enabled)
        .map(([key]) => CHAR_SETS[key]);

    if (!activeSets.length) return '';

    const pool = activeSets.join('');
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);

    return Array.from(randomValues, (n) => pool[n % pool.length]).join('');
}

function strengthLabel(length, optionsCount) {
    const score = length * optionsCount;
    if (score >= 60) return { label: 'Strong', color: 'text-success' };
    if (score >= 32) return { label: 'Medium', color: 'text-signal' };
    return { label: 'Weak', color: 'text-red-600' };
}

export default function PasswordGeneratorTool() {
    const [length, setLength] = useState(16);
    const [options, setOptions] = useState({
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
    });
    const [password, setPassword] = useState('');

    const regenerate = useCallback(() => {
        setPassword(generatePassword(length, options));
    }, [length, options]);

    useEffect(() => {
        regenerate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        regenerate();
    }, [length, options, regenerate]);

    const activeCount = Object.values(options).filter(Boolean).length;
    const strength = strengthLabel(length, activeCount);

    const toggleOption = (key) => {
        setOptions((prev) => {
            const next = { ...prev, [key]: !prev[key] };
            // Never allow all options to be off — fall back to lowercase.
            if (!Object.values(next).some(Boolean)) return { ...prev, lowercase: true };
            return next;
        });
    };

    return (
        <div>
            <ResultPanel title="Generated password" actions={<CopyButton text={password} />}>
                <p className="break-all rounded-md bg-base px-3 py-3 font-mono text-lg text-ink">
                    {password || '—'}
                </p>
                <p className={`mt-2 text-xs font-mono uppercase tracking-wide ${strength.color}`}>
                    {strength.label}
                </p>
            </ResultPanel>

            <div className="mt-6">
                <label htmlFor="length" className="flex justify-between text-sm font-medium text-ink font-body">
                    <span>Length</span>
                    <span className="font-mono text-accent">{length}</span>
                </label>
                <input
                    id="length"
                    type="range"
                    min={4}
                    max={64}
                    value={length}
                    onChange={(e) => setLength(Number(e.target.value))}
                    className="mt-2 w-full accent-accent"
                />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {Object.keys(CHAR_SETS).map((key) => (
                    <label
                        key={key}
                        className="flex items-center gap-2.5 rounded-md border border-line bg-surface p-3 text-sm text-ink/80 font-body cursor-pointer"
                    >
                        <input
                            type="checkbox"
                            checked={options[key]}
                            onChange={() => toggleOption(key)}
                            className="h-4 w-4 accent-accent"
                        />
                        <span className="capitalize">{key}</span>
                    </label>
                ))}
            </div>

            <div className="mt-5 flex gap-2">
                <button
                    type="button"
                    onClick={regenerate}
                    className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
                >
                    Generate new
                </button>
                <ResetButton onReset={() => { setLength(16); setOptions({ uppercase: true, lowercase: true, numbers: true, symbols: true }); }} label="Reset defaults" />
            </div>
        </div>
    );
}