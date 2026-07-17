'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import { countWorkingDays } from '@/utils/calculators';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

export default function WorkingDaysCalculatorTool() {
    const [start, setStart] = useState('2026-01-01');
    const [end, setEnd] = useState('2026-01-31');
    const [holidays, setHolidays] = useState('');

    const result = useMemo(() => {
        const holidayList = holidays.split('\n').map((h) => h.trim()).filter(Boolean);
        return countWorkingDays(start, end, holidayList);
    }, [start, end, holidays]);

    return (
        <div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="wd-start">Start date</label>
                    <input id="wd-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="wd-end">End date</label>
                    <input id="wd-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
                </div>
            </div>

            <div className="mt-4">
                <label className={labelClass} htmlFor="wd-holidays">Holidays to exclude (one per line, YYYY-MM-DD) — optional</label>
                <textarea id="wd-holidays" value={holidays} onChange={(e) => setHolidays(e.target.value)} rows={3}
                    className={`${inputClass} resize-none font-mono`} placeholder="2026-01-15 &#10; 2026-01-26" />
            </div>

            {!result ? (
                <p className="mt-4 text-sm text-red-600 font-body">End date must be on or after the start date.</p>
            ) : (
                <ResultPanel title="Result">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Working days</p><p className="mt-1 font-mono text-2xl text-accent">{result.workingDays}</p></div>
                        <div><p className="text-xs text-ink/50 font-mono uppercase">Total calendar days</p><p className="mt-1 font-mono text-2xl text-ink">{result.totalDays}</p></div>
                    </div>
                </ResultPanel>
            )}
        </div>
    );
}