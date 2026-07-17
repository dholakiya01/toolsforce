'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function fmt(n) {
    return (Number(n) || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function SalaryCalculatorTool() {
    const [ctc, setCtc] = useState(600000);
    const [basicPct, setBasicPct] = useState(40);
    const [hraPct, setHraPct] = useState(50);
    const [pfPct, setPfPct] = useState(12);
    const [profTaxMonthly, setProfTaxMonthly] = useState(200);

    const result = useMemo(() => {
        const annualCtc = Number(ctc) || 0;
        const basic = (annualCtc * (Number(basicPct) || 0)) / 100;
        const hra = (basic * (Number(hraPct) || 0)) / 100;
        const otherAllowances = Math.max(annualCtc - basic - hra, 0);
        const pfAnnual = (basic * (Number(pfPct) || 0)) / 100;
        const profTaxAnnual = (Number(profTaxMonthly) || 0) * 12;
        const netAnnual = annualCtc - pfAnnual - profTaxAnnual;
        const netMonthly = netAnnual / 12;

        return { basic, hra, otherAllowances, pfAnnual, profTaxAnnual, netAnnual, netMonthly };
    }, [ctc, basicPct, hraPct, pfPct, profTaxMonthly]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="ctc">Annual CTC</label>
                    <input id="ctc" type="number" min="0" value={ctc} onChange={(e) => setCtc(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="basic-pct">Basic (% of CTC)</label>
                    <input id="basic-pct" type="number" min="0" max="100" value={basicPct} onChange={(e) => setBasicPct(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="hra-pct">HRA (% of Basic)</label>
                    <input id="hra-pct" type="number" min="0" max="100" value={hraPct} onChange={(e) => setHraPct(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="pf-pct">Employee PF (% of Basic)</label>
                    <input id="pf-pct" type="number" min="0" max="100" value={pfPct} onChange={(e) => setPfPct(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="pt">Professional tax (monthly)</label>
                    <input id="pt" type="number" min="0" value={profTaxMonthly} onChange={(e) => setProfTaxMonthly(e.target.value)} className={inputClass} />
                </div>
            </div>

            <ResultPanel title="Breakdown">
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div className="flex justify-between text-ink/70"><span>Basic (annual)</span><span className="font-mono">{fmt(result.basic)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>HRA (annual)</span><span className="font-mono">{fmt(result.hra)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>Other allowances (annual)</span><span className="font-mono">{fmt(result.otherAllowances)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>PF deduction (annual)</span><span className="font-mono">-{fmt(result.pfAnnual)}</span></div>
                    <div className="flex justify-between text-ink/70"><span>Professional tax (annual)</span><span className="font-mono">-{fmt(result.profTaxAnnual)}</span></div>
                </div>
                <div className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
                    <div className="flex justify-between font-semibold text-ink"><span>Net annual (in-hand)</span><span className="font-mono text-accent">{fmt(result.netAnnual)}</span></div>
                    <div className="flex justify-between font-semibold text-ink"><span>Net monthly (in-hand)</span><span className="font-mono text-accent">{fmt(result.netMonthly)}</span></div>
                </div>
                <p className="mt-3 text-xs text-ink/40 font-mono">Estimate only — excludes income tax, which depends on your tax regime and deductions.</p>
            </ResultPanel>
        </div>
    );
}