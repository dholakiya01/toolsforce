'use client';
import { useState, useCallback, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';
import { FOREGROUND_COLORS, BACKGROUND_COLORS, STYLES, lineToConsoleLog } from '@/utils/ansiColors';

const selectClass = 'rounded-md border border-line bg-surface px-2 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent';

let idCounter = 0;
const nextId = () => {
    idCounter += 1;
    return `line-${idCounter}`;
};

const DEFAULT_LINES = [
    { id: nextId(), text: '==============================================', fg: 32, bg: null, styles: {} },
    { id: nextId(), text: '🚀 Premium Node Server is now running!', fg: 36, bg: null, styles: {} },
    { id: nextId(), text: '🔗 Local URL: http://localhost:3000', fg: 35, bg: null, styles: {} },
    { id: nextId(), text: '==============================================', fg: 32, bg: null, styles: {} },
];

function lineStyle(line) {
    const fg = FOREGROUND_COLORS.find((c) => c.code === Number(line.fg));
    const bg = BACKGROUND_COLORS.find((c) => c.code === (line.bg === null ? null : Number(line.bg)));
    const decorations = [];
    if (line.styles.underline) decorations.push('underline');
    if (line.styles.strikethrough) decorations.push('line-through');

    return {
        color: fg ? fg.hex : '#e5e5e5',
        backgroundColor: bg && bg.hex ? bg.hex : 'transparent',
        fontWeight: line.styles.bold ? 700 : 400,
        fontStyle: line.styles.italic ? 'italic' : 'normal',
        textDecoration: decorations.length ? decorations.join(' ') : 'none',
        opacity: line.styles.dim ? 0.6 : 1,
        padding: bg && bg.hex ? '1px 6px' : 0,
        borderRadius: bg && bg.hex ? '2px' : 0,
    };
}

export default function ConsoleColorGeneratorTool() {
    const [lines, setLines] = useState(DEFAULT_LINES);
    const { downloadAsText } = useDownload();

    const updateLine = useCallback((id, patch) => {
        setLines((prev) => prev.map((line) => (line.id === id ? { ...line, ...patch } : line)));
    }, []);

    const toggleStyle = useCallback((id, key) => {
        setLines((prev) =>
            prev.map((line) => (line.id === id ? { ...line, styles: { ...line.styles, [key]: !line.styles[key] } } : line))
        );
    }, []);

    const addLine = () => {
        setLines((prev) => [...prev, { id: nextId(), text: 'New log line', fg: 37, bg: null, styles: {} }]);
    };

    const removeLine = (id) => {
        setLines((prev) => (prev.length > 1 ? prev.filter((line) => line.id !== id) : prev));
    };

    const code = useMemo(() => lines.map(lineToConsoleLog).join('\n'), [lines]);

    return (
        <div>
            <div className="space-y-3">
                {lines.map((line) => (
                    <div key={line.id} className="flex flex-wrap items-center gap-2 rounded-md border border-line bg-surface p-2.5">
                        <input
                            value={line.text}
                            onChange={(e) => updateLine(line.id, { text: e.target.value })}
                            placeholder="Text to log"
                            className="min-w-[10rem] flex-1 rounded-md border border-line bg-base px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                        />

                        <select
                            value={line.fg}
                            onChange={(e) => updateLine(line.id, { fg: Number(e.target.value) })}
                            className={selectClass}
                            aria-label="Text color"
                        >
                            {FOREGROUND_COLORS.map((c) => (
                                <option key={c.code} value={c.code}>{c.name}</option>
                            ))}
                        </select>

                        <select
                            value={line.bg === null ? '' : line.bg}
                            onChange={(e) => updateLine(line.id, { bg: e.target.value === '' ? null : Number(e.target.value) })}
                            className={selectClass}
                            aria-label="Background color"
                        >
                            {BACKGROUND_COLORS.map((c) => (
                                <option key={c.name} value={c.code === null ? '' : c.code}>{c.name}</option>
                            ))}
                        </select>

                        <div className="flex gap-1">
                            {STYLES.map((s) => (
                                <button
                                    key={s.key}
                                    type="button"
                                    onClick={() => toggleStyle(line.id, s.key)}
                                    className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${line.styles[s.key] ? 'bg-accent text-white' : 'border border-line text-ink/50 hover:border-accent'
                                        }`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => removeLine(line.id)}
                            className="ml-auto text-ink/40 hover:text-red-600 transition-colors"
                            aria-label="Remove line"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={addLine}
                className="mt-3 rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
            >
                + Add line
            </button>

            {/* Terminal-style live preview */}
            <div className="mt-6">
                <p className="mb-2 text-xs font-mono uppercase tracking-wide text-ink/40">Terminal preview</p>
                <div className="rounded-lg bg-[#1e1e1e] p-4 font-mono text-sm leading-relaxed">
                    {lines.map((line) => (
                        <div key={line.id} style={lineStyle(line)}>{line.text || '\u00A0'}</div>
                    ))}
                </div>
            </div>

            <ResultPanel
                title="Code"
                actions={
                    <>
                        <CopyButton text={code} />
                        <DownloadButton onDownload={() => downloadAsText(code, 'console-colors.js', 'text/javascript')} />
                    </>
                }
            >
                <pre className="max-h-72 overflow-auto rounded-md bg-base p-3 font-mono text-xs text-ink/80">{code}</pre>
            </ResultPanel>

            <div className="mt-4">
                <ResetButton onReset={() => setLines(DEFAULT_LINES)} label="Reset to example" />
            </div>
        </div>
    );
}