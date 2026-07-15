'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';

const SAMPLE = '{\n  "name": "ToolsHub",\n  "free": true,\n  "tools": ["json-formatter", "json-to-sql-table"]\n}';

export default function JsonFormatterTool() {
    const [input, setInput] = useState(SAMPLE);
    const [indent, setIndent] = useState('2');
    const { downloadAsText } = useDownload();

    const { formatted, error } = useMemo(() => {
        if (!input.trim()) return { formatted: '', error: null };
        try {
            const parsed = JSON.parse(input);
            const space = indent === 'tab' ? '\t' : Number(indent);
            return { formatted: JSON.stringify(parsed, null, space), error: null };
        } catch (err) {
            return { formatted: '', error: err.message };
        }
    }, [input, indent]);

    const handleMinify = () => {
        try {
            const parsed = JSON.parse(input);
            setInput(JSON.stringify(parsed));
        } catch {
            // Invalid JSON — the error message below already explains it.
        }
    };

    return (
        <div>
            <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-ink font-body" htmlFor="json-input">Paste JSON</label>
                <div className="flex items-center gap-2">
                    <label className="text-xs font-mono text-ink/40" htmlFor="json-indent">Indent</label>
                    <select
                        id="json-indent"
                        value={indent}
                        onChange={(e) => setIndent(e.target.value)}
                        className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                        <option value="2">2 spaces</option>
                        <option value="4">4 spaces</option>
                        <option value="tab">Tab</option>
                    </select>
                </div>
            </div>

            <textarea
                id="json-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />

            {error && <p className="mt-2 text-sm text-red-600 font-body">Invalid JSON: {error}</p>}

            <div className="mt-3 flex gap-2">
                <button
                    type="button"
                    onClick={handleMinify}
                    className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                >
                    Minify
                </button>
                <ResetButton onReset={() => setInput('')} label="Clear" />
            </div>

            {formatted && (
                <ResultPanel
                    title="Formatted JSON"
                    actions={
                        <>
                            <CopyButton text={formatted} />
                            <DownloadButton onDownload={() => downloadAsText(formatted, 'formatted.json', 'application/json')} />
                        </>
                    }
                >
                    <pre className="max-h-96 overflow-auto rounded-md bg-base p-3 font-mono text-xs text-ink/80">{formatted}</pre>
                </ResultPanel>
            )}
        </div>
    );
}