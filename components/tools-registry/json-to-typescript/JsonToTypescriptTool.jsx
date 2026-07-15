'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import { useDownload } from '@/hooks/useDownload';
import { jsonToTypeScript } from '@/utils/jsonToTypescript';

const SAMPLE =
    '{\n  "id": 1,\n  "name": "Ada Lovelace",\n  "active": true,\n  "tags": ["math", "computing"],\n  "address": { "city": "London", "zip": "SW1" }\n}';

export default function JsonToTypescriptTool() {
    const [input, setInput] = useState(SAMPLE);
    const [rootName, setRootName] = useState('RootObject');
    const { downloadAsText } = useDownload();

    const { output, error } = useMemo(() => {
        if (!input.trim()) return { output: '', error: null };
        try {
            const parsed = JSON.parse(input);
            return { output: jsonToTypeScript(parsed, rootName || 'RootObject'), error: null };
        } catch (err) {
            return { output: '', error: err.message };
        }
    }, [input, rootName]);

    return (
        <div>
            <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="ts-json-input">Paste JSON</label>
            <textarea
                id="ts-json-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />

            <div className="mt-3 flex items-center gap-2">
                <label className="text-xs font-mono uppercase tracking-wide text-ink/40" htmlFor="root-name">Root interface name</label>
                <input
                    id="root-name"
                    value={rootName}
                    onChange={(e) => setRootName(e.target.value)}
                    className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
            </div>

            {error && <p className="mt-2 text-sm text-red-600 font-body">Invalid JSON: {error}</p>}

            {output && (
                <ResultPanel
                    title="TypeScript"
                    actions={
                        <>
                            <CopyButton text={output} />
                            <DownloadButton onDownload={() => downloadAsText(output, 'types.ts', 'text/typescript')} />
                        </>
                    }
                >
                    <pre className="max-h-96 overflow-auto rounded-md bg-base p-3 font-mono text-xs text-ink/80">{output}</pre>
                </ResultPanel>
            )}
        </div>
    );
}