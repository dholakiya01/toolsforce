'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import { useDownload } from '@/hooks/useDownload';
import { jsonToMongooseSchema } from '@/utils/jsonToMongoose';

const SAMPLE =
    '{\n  "name": "Ada Lovelace",\n  "email": "ada@example.com",\n  "createdAt": "2026-01-01T00:00:00.000Z",\n  "tags": ["math", "computing"]\n}';

export default function JsonToMongodbSchemaTool() {
    const [input, setInput] = useState(SAMPLE);
    const [modelName, setModelName] = useState('User');
    const { downloadAsText } = useDownload();

    const { output, error } = useMemo(() => {
        if (!input.trim()) return { output: '', error: null };
        try {
            const parsed = JSON.parse(input);
            return { output: jsonToMongooseSchema(parsed, modelName || 'Model'), error: null };
        } catch (err) {
            return { output: '', error: err.message };
        }
    }, [input, modelName]);

    return (
        <div>
            <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="mongo-json-input">Paste JSON</label>
            <textarea
                id="mongo-json-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />

            <div className="mt-3 flex items-center gap-2">
                <label className="text-xs font-mono uppercase tracking-wide text-ink/40" htmlFor="model-name">Model name</label>
                <input
                    id="model-name"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
            </div>

            {error && <p className="mt-2 text-sm text-red-600 font-body">Invalid JSON: {error}</p>}

            {output && (
                <ResultPanel
                    title="Mongoose schema"
                    actions={
                        <>
                            <CopyButton text={output} />
                            <DownloadButton onDownload={() => downloadAsText(output, `${modelName || 'Model'}.js`, 'text/javascript')} />
                        </>
                    }
                >
                    <pre className="max-h-96 overflow-auto rounded-md bg-base p-3 font-mono text-xs text-ink/80">{output}</pre>
                </ResultPanel>
            )}
        </div>
    );
}