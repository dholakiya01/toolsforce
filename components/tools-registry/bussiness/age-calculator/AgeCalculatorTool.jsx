'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import { calculateAge } from '@/utils/calculators';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function todayISO() {
    return new Date().toISOString().split('T')[0];
}

export default function AgeCalculatorTool() {
    const [dob, setDob] = useState('1995-06-15');
    const [asOf, setAsOf] = useState(() => todayISO());

    const result = useMemo(() => calculateAge(dob, asOf), [dob, asOf]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="dob">Date of birth</label>
                    <input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="as-of">As of date</label>
                    <input id="as-of" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className={inputClass} />
                </div>
            </div>

            {!result ? (
                <p className="mt-4 text-sm text-red-600 font-body">Enter a valid date of birth that isn&apos;t after the &quot;as of&quot; date.</p>
            ) : (
                <ResultPanel title="Age">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Years</p><p className="mt-1 font-mono text-2xl text-accent">{result.years}</p></div>
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Months</p><p className="mt-1 font-mono text-2xl text-ink">{result.months}</p></div>
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Days</p><p className="mt-1 font-mono text-2xl text-ink">{result.days}</p></div>
                    </div>
                    <p className="mt-4 text-sm text-ink/60 font-body">{result.daysToNextBirthday} days until the next birthday.</p>
                </ResultPanel>
            )}
        </div>
    );
}