'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';
const RATES = [5, 12, 18, 28];

function fmt(n) {
    return (Number(n) || 0).toFixed(2);
}

export default function GstCalculatorTool() {
    const [amount, setAmount] = useState(1000);
    const [rate, setRate] = useState('18');
    const [customRate, setCustomRate] = useState('18');
    const [mode, setMode] = useState('add'); // 'add' | 'remove'

    const effectiveRate = rate === 'custom' ? Number(customRate) || 0 : Number(rate);

    const result = useMemo(() => {
        const amt = Number(amount) || 0;
        const r = effectiveRate;

        if (mode === 'add') {
            const gst = (amt * r) / 100;
            return { base: amt, gst, total: amt + gst };
        }
        const base = amt / (1 + r / 100);
        console.log(base, "base...");

        const gst = amt - base;
        return { base, gst, total: amt };
    }, [amount, effectiveRate, mode]);

    return (
        <div>
            <div className="flex gap-2">
                <button type="button" onClick={() => setMode('add')}
                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${mode === 'add' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>
                    Add GST
                </button>
                <button type="button" onClick={() => setMode('remove')}
                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${mode === 'remove' ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}>
                    Remove GST
                </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="gst-amount">{mode === 'add' ? 'Amount (excl. GST)' : 'Amount (incl. GST)'}</label>
                    <input id="gst-amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="gst-rate">GST rate (%)</label>
                    <select id="gst-rate" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass}>
                        {RATES.map((r) => <option key={r} value={String(r)}>{r}%</option>)}
                        <option value="custom">Custom…</option>
                    </select>
                    {rate === 'custom' && (
                        <input type="number" min="0" step="0.01" value={customRate} onChange={(e) => setCustomRate(e.target.value)} className={`${inputClass} mt-2`} placeholder="Custom rate %" />
                    )}
                </div>
            </div>

            <ResultPanel title="Result">
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div className="flex justify-between text-ink/70"><span>Base amount</span><span className="font-mono">{fmt(result.base)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>Total GST</span><span className="font-mono">{fmt(result.gst)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>CGST (50%)</span><span className="font-mono">{fmt(result.gst / 2)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>SGST (50%)</span><span className="font-mono">{fmt(result.gst / 2)}</span></div>
                </div>
                <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold text-ink">
                    <span>Total amount</span>
                    <span className="font-mono text-accent">{fmt(result.total)}</span>
                </div>
            </ResultPanel>
        </div>
    );
}