'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import { timeDifference } from '@/utils/calculators';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function nowLocalISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
}

export default function TimeDifferenceCalculatorTool() {
    const [start, setStart] = useState(() => nowLocalISO());
    const [end, setEnd] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0, 16);
    });

    const result = useMemo(() => timeDifference(start, end), [start, end]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="td-start">Start date & time</label>
                    <input id="td-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="td-end">End date & time</label>
                    <input id="td-end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
                </div>
            </div>

            {result && (
                <ResultPanel title="Difference">
                    <div className="grid gap-3 sm:grid-cols-4">
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Days</p><p className="mt-1 font-mono text-2xl text-accent">{result.days}</p></div>
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Hours</p><p className="mt-1 font-mono text-2xl text-ink">{result.hours}</p></div>
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Minutes</p><p className="mt-1 font-mono text-2xl text-ink">{result.minutes}</p></div>
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Seconds</p><p className="mt-1 font-mono text-2xl text-ink">{result.seconds}</p></div>
                    </div>
                </ResultPanel>
            )}
        </div>
    );
}