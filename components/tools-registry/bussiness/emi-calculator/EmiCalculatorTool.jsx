'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import { calculateEmi } from '@/utils/calculators';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function fmt(n) {
    return (Number(n) || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function EmiCalculatorTool() {
    const [principal, setPrincipal] = useState(500000);
    const [rate, setRate] = useState(10.5);
    const [years, setYears] = useState(5);

    const result = useMemo(() => calculateEmi(principal, rate, Number(years) * 12), [principal, rate, years]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <label className={labelClass} htmlFor="emi-principal">Loan amount</label>
                    <input id="emi-principal" type="number" min="0" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="emi-rate">Interest rate (annual %)</label>
                    <input id="emi-rate" type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="emi-years">Tenure (years)</label>
                    <input id="emi-years" type="number" min="0" step="0.5" value={years} onChange={(e) => setYears(e.target.value)} className={inputClass} />
                </div>
            </div>

            <ResultPanel title="Result">
                <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                        <p className="text-xs text-ink/50 font-mono uppercase">Monthly EMI</p>
                        <p className="mt-1 font-mono text-xl text-accent">{fmt(result.emi)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-ink/50 font-mono uppercase">Total interest</p>
                        <p className="mt-1 font-mono text-xl text-ink">{fmt(result.totalInterest)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-ink/50 font-mono uppercase">Total payment</p>
                        <p className="mt-1 font-mono text-xl text-ink">{fmt(result.totalPayment)}</p>
                    </div>
                </div>
            </ResultPanel>
        </div>
    );
}