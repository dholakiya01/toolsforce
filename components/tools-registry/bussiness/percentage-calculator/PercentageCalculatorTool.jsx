'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const MODES = [
    { id: 'of', label: 'X% of Y' },
    { id: 'isWhatPercent', label: 'X is what % of Y' },
    { id: 'change', label: '% change (X → Y)' },
];

function fmt(n) {
    return (Number(n) || 0).toFixed(2);
}

export default function PercentageCalculatorTool() {
    const [mode, setMode] = useState('of');
    const [x, setX] = useState(20);
    const [y, setY] = useState(150);

    const result = useMemo(() => {
        const X = Number(x) || 0;
        const Y = Number(y) || 0;
        if (mode === 'of') return { value: (X / 100) * Y, label: `${fmt(X)}% of ${fmt(Y)} is` };
        if (mode === 'isWhatPercent') return { value: Y ? (X / Y) * 100 : 0, label: `${fmt(X)} is this % of ${fmt(Y)}` };
        return { value: X ? ((Y - X) / X) * 100 : 0, label: `Change from ${fmt(X)} to ${fmt(Y)} is` };
    }, [mode, x, y]);

    return (
        <div>
            <div className="flex flex-wrap gap-2">
                {MODES.map((m) => (
                    <button key={m.id} type="button" onClick={() => setMode(m.id)}
                        className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === m.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>
                        {m.label}
                    </button>
                ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="pct-x">X</label>
                    <input id="pct-x" type="number" value={x} onChange={(e) => setX(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="pct-y">Y</label>
                    <input id="pct-y" type="number" value={y} onChange={(e) => setY(e.target.value)} className={inputClass} />
                </div>
            </div>

            <ResultPanel title="Result">
                <p className="text-sm text-ink/60 font-body">{result.label}</p>
                <p className="mt-1 font-mono text-2xl text-accent">
                    {mode === 'of' ? fmt(result.value) : `${fmt(result.value)}%`}
                </p>
            </ResultPanel>
        </div>
    );
}