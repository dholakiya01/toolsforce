'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import { calculateEmi } from '@/utils/calculators';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function fmt(n) {
    return (Number(n) || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function LoanCalculatorTool() {
    const [loanAmount, setLoanAmount] = useState(1500000);
    const [downPayment, setDownPayment] = useState(300000);
    const [rate, setRate] = useState(9);
    const [years, setYears] = useState(15);
    const [feePct, setFeePct] = useState(1);

    const result = useMemo(() => {
        const principal = Math.max((Number(loanAmount) || 0) - (Number(downPayment) || 0), 0);
        const emiResult = calculateEmi(principal, rate, Number(years) * 12);
        const processingFee = (principal * (Number(feePct) || 0)) / 100;
        const totalCost = emiResult.totalPayment + (Number(downPayment) || 0) + processingFee;
        return { principal, ...emiResult, processingFee, totalCost };
    }, [loanAmount, downPayment, rate, years, feePct]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="loan-amount">Loan/asset amount</label>
                    <input id="loan-amount" type="number" min="0" value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="down-payment">Down payment</label>
                    <input id="down-payment" type="number" min="0" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="loan-rate">Interest rate (annual %)</label>
                    <input id="loan-rate" type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="loan-years">Tenure (years)</label>
                    <input id="loan-years" type="number" min="0" step="0.5" value={years} onChange={(e) => setYears(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="loan-fee">Processing fee (%)</label>
                    <input id="loan-fee" type="number" min="0" step="0.1" value={feePct} onChange={(e) => setFeePct(e.target.value)} className={inputClass} />
                </div>
            </div>

            <ResultPanel title="Result">
                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex justify-between text-sm text-ink/70"><span>Financed principal</span><span className="font-mono">{fmt(result.principal)}</span></div>
                    <div className="flex justify-between text-sm text-ink/70"><span>Processing fee</span><span className="font-mono">{fmt(result.processingFee)}</span></div>
                    <div className="flex justify-between text-sm text-ink/70"><span>Total interest</span><span className="font-mono">{fmt(result.totalInterest)}</span></div>
                    <div className="flex justify-between text-sm text-ink/70"><span>Monthly EMI</span><span className="font-mono text-accent">{fmt(result.emi)}</span></div>
                </div>
                <div className="mt-4 flex justify-between border-t border-line pt-4 font-semibold text-ink">
                    <span>Total cost of loan</span>
                    <span className="font-mono text-accent">{fmt(result.totalCost)}</span>
                </div>
            </ResultPanel>
        </div>
    );
}