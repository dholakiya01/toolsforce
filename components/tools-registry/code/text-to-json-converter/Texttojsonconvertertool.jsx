'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import { useDownload } from '@/hooks/useDownload';
import { parseTextToJson } from '@/utils/textToJson';

const SAMPLE = `name: Alice
age: 30
active: true
salary: 45000.50
notes: null

name: Bob
age: 25
active: false
salary: 38000`;

const inputClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';

export default function TextToJsonConverterTool() {
    const [input, setInput] = useState(SAMPLE);
    const [separator, setSeparator] = useState(':');
    const [customSeparator, setCustomSeparator] = useState('');
    const [inferTypes, setInferTypes] = useState(true);
    const [splitArrays, setSplitArrays] = useState(false);
    const { downloadAsText } = useDownload();

    const effectiveSeparator = separator === 'custom' ? customSeparator || ':' : separator;

    const output = useMemo(() => {
        if (!input.trim()) return '';
        try {
            const result = parseTextToJson(input, { separator: effectiveSeparator, inferTypes, splitArrays });
            return JSON.stringify(result, null, 2);
        } catch {
            return '';
        }
    }, [input, effectiveSeparator, inferTypes, splitArrays]);

    return (
        <div>
            <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="ttj-input">
                Paste key-value text (blank line = new record)
            </label>
            <textarea
                id="ttj-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                    <label className="text-xs font-mono uppercase tracking-wide text-ink/40" htmlFor="ttj-sep">Separator</label>
                    <select id="ttj-sep" value={separator} onChange={(e) => setSeparator(e.target.value)} className={inputClass}>
                        <option value=":">: (colon)</option>
                        <option value="=">= (equals)</option>
                        <option value="custom">Custom…</option>
                    </select>
                    {separator === 'custom' && (
                        <input
                            value={customSeparator}
                            onChange={(e) => setCustomSeparator(e.target.value)}
                            placeholder="e.g. ->"
                            className={`${inputClass} w-20`}
                        />
                    )}
                </div>

                <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
                    <input type="checkbox" checked={inferTypes} onChange={(e) => setInferTypes(e.target.checked)} className="h-4 w-4 accent-accent" />
                    Detect data types
                </label>

                <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
                    <input type="checkbox" checked={splitArrays} onChange={(e) => setSplitArrays(e.target.checked)} className="h-4 w-4 accent-accent" />
                    Split &quot;a, b, c&quot; into arrays
                </label>
            </div>

            <p className="mt-2 text-xs text-ink/40 font-mono">
                With type detection on: <span className="text-signal">true</span>/<span className="text-signal">false</span> → boolean,
                {' '}<span className="text-ink/40">null</span> → null, numbers stay unquoted — everything else stays a string.
            </p>

            {output && (
                <ResultPanel
                    title="JSON"
                    actions={
                        <>
                            <CopyButton text={output} />
                            <DownloadButton onDownload={() => downloadAsText(output, 'converted.json', 'application/json')} />
                        </>
                    }
                >
                    <pre className="max-h-96 overflow-auto rounded-md bg-base p-3 font-mono text-xs text-ink/80">{output}</pre>
                </ResultPanel>
            )}
        </div>
    );
}