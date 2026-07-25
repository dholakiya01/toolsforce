'use client';
import { useState, useEffect, useCallback } from 'react';
import {
    factorialSteps, fibonacciSteps, sumDigitsSteps, powerSteps, gcdSteps, RECURSION_COMPLEXITY,
} from '@/utils/recursionAlgorithms';

const inputClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent w-24';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

const FUNCTIONS = [
    { id: 'factorial', label: 'Factorial', complexityKey: 'factorial', params: [{ key: 'n', label: 'n', default: 5, max: 12 }], run: ({ n }) => factorialSteps(n) },
    { id: 'fibonacci', label: 'Fibonacci', complexityKey: 'fibonacci', params: [{ key: 'n', label: 'n', default: 6, max: 10 }], run: ({ n }) => fibonacciSteps(n) },
    { id: 'sumDigits', label: 'Sum of Digits', complexityKey: 'sumDigits', params: [{ key: 'n', label: 'n', default: 1234, max: 999999999 }], run: ({ n }) => sumDigitsSteps(n) },
    { id: 'power', label: 'Power (base^exp)', complexityKey: 'power', params: [{ key: 'base', label: 'base', default: 2, max: 20 }, { key: 'exp', label: 'exp', default: 6, max: 15 }], run: ({ base, exp }) => powerSteps(base, exp) },
    { id: 'gcd', label: 'GCD (Euclidean)', complexityKey: 'gcd', params: [{ key: 'a', label: 'a', default: 48, max: 100000 }, { key: 'b', label: 'b', default: 18, max: 100000 }], run: ({ a, b }) => gcdSteps(a, b) },
];

export default function Recursionvisualizertool() {
    const [funcId, setFuncId] = useState('factorial');
    const func = FUNCTIONS.find((f) => f.id === funcId) || FUNCTIONS[0];

    const [params, setParams] = useState(() => Object.fromEntries(func.params.map((p) => [p.key, p.default])));
    const [steps, setSteps] = useState(null);
    const [currentStep, setCurrentStep] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [speed, setSpeed] = useState(500);
    const [error, setError] = useState(null);

    const handleFuncChange = (id) => {
        const next = FUNCTIONS.find((f) => f.id === id);
        setFuncId(id);
        setParams(Object.fromEntries(next.params.map((p) => [p.key, p.default])));
        setSteps(null);
        setPlaying(false);
        setError(null);
    };

    const handleRun = useCallback(() => {
        for (const p of func.params) {
            const v = Number(params[p.key]);
            if (!Number.isFinite(v)) {
                setError(`Enter a valid number for ${p.label}.`);
                return;
            }
            if (Math.abs(v) > p.max) {
                setError(`Keep ${p.label} at or below ${p.max} so the call stack stays readable.`);
                return;
            }
        }
        setError(null);
        const generated = func.run(params);
        setSteps(generated);
        setCurrentStep(0);
        setPlaying(false);
    }, [func, params]);

    useEffect(() => {
        if (!playing || !steps) return undefined;
        if (currentStep >= steps.length - 1) {
            setPlaying(false);
            return undefined;
        }
        const timer = setTimeout(() => setCurrentStep((s) => s + 1), speed);
        return () => clearTimeout(timer);
    }, [playing, currentStep, steps, speed]);

    const stepData = steps ? steps[currentStep] : null;
    const complexity = RECURSION_COMPLEXITY[func.complexityKey];

    return (
        <div>
            {/* Function picker */}
            <div className="flex flex-wrap gap-2">
                {FUNCTIONS.map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        onClick={() => handleFuncChange(f.id)}
                        className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${funcId === f.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Params */}
            <div className="mt-4 flex flex-wrap items-end gap-4">
                {func.params.map((p) => (
                    <div key={p.key}>
                        <label className={labelClass} htmlFor={`rec-${p.key}`}>{p.label}</label>
                        <input
                            id={`rec-${p.key}`}
                            type="number"
                            value={params[p.key]}
                            onChange={(e) => setParams((prev) => ({ ...prev, [p.key]: e.target.value }))}
                            className={inputClass}
                        />
                    </div>
                ))}
                <button type="button" onClick={handleRun} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
                    Run
                </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 rounded-md border border-line bg-base px-3 py-2 text-xs font-mono">
                <span className="text-ink/40">Complexity —</span>
                <span>Time <b className="text-signal">{complexity.time}</b></span>
                <span>Space (call stack) <b className="text-accent">{complexity.space}</b></span>
            </div>

            {error && <p className="mt-2 text-sm text-red-600 font-body">{error}</p>}

            {stepData && (
                <>
                    {/* Call stack visualization — newest call on top, like a real stack trace */}
                    <div className="mt-6 flex min-h-[18rem] flex-col-reverse items-stretch gap-1.5 rounded-lg border border-line bg-base p-4">
                        {stepData.stack.length === 0 && (
                            <p className="text-center text-sm text-ink/40 font-mono">Call stack is empty</p>
                        )}
                        {stepData.stack.map((frame, i) => (
                            <div
                                key={frame.id}
                                className={`flex items-center justify-between rounded-md border px-4 py-2.5 font-mono text-sm transition-colors ${frame.status === 'returning'
                                        ? 'border-success bg-success/10 text-ink'
                                        : i === stepData.stack.length - 1
                                            ? 'border-accent bg-accent-light text-accent-dark'
                                            : 'border-line bg-surface text-ink/70'
                                    }`}
                            >
                                <span>{frame.label}</span>
                                {frame.status === 'returning' && <span className="text-success">→ {frame.result}</span>}
                            </div>
                        ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                        <p className="text-sm text-ink/70 font-body">{stepData.message}</p>
                        <p className="font-mono text-xs text-ink/40">Step {currentStep + 1} / {steps.length}</p>
                    </div>

                    {/* Playback controls */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setCurrentStep(0)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">⏮ Reset</button>
                        <button type="button" onClick={() => setCurrentStep((s) => Math.max(0, s - 1))} disabled={currentStep === 0} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors disabled:opacity-40">◀ Prev</button>
                        <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
                            {playing ? '⏸ Pause' : '▶ Play'}
                        </button>
                        <button type="button" onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))} disabled={currentStep === steps.length - 1} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors disabled:opacity-40">Next ▶</button>

                        <div className="ml-auto flex items-center gap-2">
                            <label className="text-xs font-mono uppercase text-ink/40" htmlFor="rec-speed">Speed</label>
                            <input id="rec-speed" type="range" min="100" max="1200" step="100" value={1300 - speed} onChange={(e) => setSpeed(1300 - Number(e.target.value))} className="w-28 accent-accent" />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}