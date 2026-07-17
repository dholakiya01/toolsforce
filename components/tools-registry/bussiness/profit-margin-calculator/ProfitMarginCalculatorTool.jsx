'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function fmt(n) {
    return (Number(n) || 0).toFixed(2);
}

export default function ProfitMarginCalculatorTool() {
    const [cost, setCost] = useState(100);
    const [price, setPrice] = useState(150);

    const result = useMemo(() => {
        const cp = Number(cost) || 0; // Cost price
        const sp = Number(price) || 0; // Selling price
        const profit = sp - cp;
        const marginPct = sp ? (profit / sp) * 100 : 0;
        const markupPct = cp ? (profit / cp) * 100 : 0;
        return { profit, marginPct, markupPct };
    }, [cost, price]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="cost">Cost price</label>
                    <input id="cost" type="number" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="price">Selling price</label>
                    <input id="price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
                </div>
            </div>

            <ResultPanel title="Result">
                <div className="grid gap-2 text-sm sm:grid-cols-3">
                    <div className="flex justify-between sm:block">
                        <span className="text-ink/60">Profit</span>
                        <p className="font-mono text-lg text-ink">{fmt(result.profit)}</p>
                    </div>
                    <div className="flex justify-between sm:block">
                        <span className="text-ink/60">Margin</span>
                        <p className="font-mono text-lg text-accent">{fmt(result.marginPct)}%</p>
                    </div>
                    <div className="flex justify-between sm:block">
                        <span className="text-ink/60">Markup</span>
                        <p className="font-mono text-lg text-ink">{fmt(result.markupPct)}%</p>
                    </div>
                </div>
            </ResultPanel>
        </div>
    );
}