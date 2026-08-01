'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';
import { parseSqlQuery } from '@/utils/Sqlparser';

const SAMPLE = `SELECT u.id, u.name, o.total
FROM users u
JOIN orders o ON u.id = o.user_id
LEFT JOIN products p ON o.product_id = p.id
WHERE u.active = 1
  AND o.total > 100
GROUP BY u.id, u.name
ORDER BY o.total DESC
LIMIT 20;`;

const DIALECTS = [
    { label: 'Standard SQL', value: 'sql' },
    { label: 'MySQL', value: 'mysql' },
    { label: 'PostgreSQL', value: 'postgresql' },
    { label: 'SQLite', value: 'sqlite' },
    { label: 'BigQuery', value: 'bigquery' },
    { label: 'TransactSQL', value: 'transactsql' },
];

// Clause colour tokens — using your design token palette
const CLAUSE_META = {
    SELECT: { bg: 'bg-accent-light', text: 'text-accent', border: 'border-accent/30', label: 'SELECT' },
    FROM: { bg: 'bg-success/10', text: 'text-success', border: 'border-success/30', label: 'FROM' },
    JOIN: { bg: 'bg-signal/10', text: 'text-signal', border: 'border-signal/30', label: 'JOIN' },
    'LEFT JOIN': { bg: 'bg-signal/10', text: 'text-signal', border: 'border-signal/30', label: 'LEFT JOIN' },
    'RIGHT JOIN': { bg: 'bg-signal/10', text: 'text-signal', border: 'border-signal/30', label: 'RIGHT JOIN' },
    'INNER JOIN': { bg: 'bg-signal/10', text: 'text-signal', border: 'border-signal/30', label: 'INNER JOIN' },
    'FULL JOIN': { bg: 'bg-signal/10', text: 'text-signal', border: 'border-signal/30', label: 'FULL JOIN' },
    WHERE: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', label: 'WHERE' },
    'GROUP BY': { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', label: 'GROUP BY' },
    HAVING: { bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-200', label: 'HAVING' },
    'ORDER BY': { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', label: 'ORDER BY' },
    LIMIT: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200', label: 'LIMIT' },
    OFFSET: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200', label: 'OFFSET' },
    WITH: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', label: 'WITH' },
    UNION: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', label: 'UNION' },
    INSERT: { bg: 'bg-accent-light', text: 'text-accent', border: 'border-accent/30', label: 'INSERT' },
    UPDATE: { bg: 'bg-accent-light', text: 'text-accent', border: 'border-accent/30', label: 'UPDATE' },
    DELETE: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', label: 'DELETE' },
    CREATE: { bg: 'bg-success/10', text: 'text-success', border: 'border-success/30', label: 'CREATE' },
    SET: { bg: 'bg-signal/10', text: 'text-signal', border: 'border-signal/30', label: 'SET' },
};

const CLAUSE_ORDER = [
    'WITH', 'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE',
    'FROM', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN',
    'WHERE', 'SET', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'UNION',
];

// Keyword sets for syntax highlighting (plain text render)
const KEYWORDS = new Set([
    'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'FULL',
    'ON', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'AS', 'DISTINCT', 'ALL',
    'GROUP', 'ORDER', 'BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION', 'WITH',
    'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE',
    'ALTER', 'DROP', 'INDEX', 'VIEW', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
    'EXISTS', 'BETWEEN', 'LIKE', 'ASC', 'DESC', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
    'COALESCE', 'CAST', 'CONVERT', 'IF', 'IFNULL', 'ISNULL', 'NULLIF',
]);

// ── Syntax-highlighted pre block (plain JSX, no extra lib) ──────────────────
function HighlightedSQL({ sql }) {
    // tokenise: keywords vs strings vs numbers vs rest
    const tokens = useMemo(() => {
        const result = [];
        // regex: strings, numbers, keywords, identifiers/operators
        const re = /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b\d+\.?\d*\b)|(\b[A-Z_][A-Z0-9_]*\b)|([^'"\w]+)/gi;
        let m;
        while ((m = re.exec(sql)) !== null) {
            if (m[1]) result.push({ type: 'string', val: m[1] });
            else if (m[2]) result.push({ type: 'number', val: m[2] });
            else if (m[3]) result.push({ type: KEYWORDS.has(m[3].toUpperCase()) ? 'keyword' : 'ident', val: m[3] });
            else result.push({ type: 'op', val: m[4] });
        }
        return result;
    }, [sql]);

    return (
        <code className="block whitespace-pre font-mono text-xs leading-relaxed">
            {tokens.map((t, i) => {
                if (t.type === 'keyword') return <span key={i} className="text-accent font-semibold">{t.val}</span>;
                if (t.type === 'string') return <span key={i} className="text-success">{t.val}</span>;
                if (t.type === 'number') return <span key={i} className="text-signal">{t.val}</span>;
                return <span key={i} className="text-ink/80">{t.val}</span>;
            })}
        </code>
    );
}

// ── Flow diagram: tables → joins → result ───────────────────────────────────
function FlowDiagram({ parsed }) {
    const { tables, joins, queryType } = parsed;
    if (!tables.length) return null;

    // Build flow nodes: [table] → [JOIN type] → [table] → ...
    const nodes = [];
    if (tables[0]) nodes.push({ type: 'table', name: tables[0] });

    joins.forEach((j, i) => {
        nodes.push({ type: 'join', name: j.type || 'JOIN', condition: j.on });
        nodes.push({ type: 'table', name: j.table });
    });

    // If no joins but multiple FROM tables (comma-separated)
    if (!joins.length && tables.length > 1) {
        tables.slice(1).forEach(t => {
            nodes.push({ type: 'join', name: 'CROSS JOIN', condition: null });
            nodes.push({ type: 'table', name: t });
        });
    }

    const joinMeta = {
        'JOIN': { color: 'bg-signal/10 border-signal/40 text-signal' },
        'INNER JOIN': { color: 'bg-signal/10 border-signal/40 text-signal' },
        'LEFT JOIN': { color: 'bg-accent-light border-accent/40 text-accent' },
        'RIGHT JOIN': { color: 'bg-purple-50 border-purple-300 text-purple-700' },
        'FULL JOIN': { color: 'bg-pink-50 border-pink-300 text-pink-700' },
        'CROSS JOIN': { color: 'bg-red-50 border-red-200 text-red-600' },
    };

    return (
        <div className="mt-6 rounded-lg border border-line bg-surface p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-4">Query Flow</p>

            {/* Flow nodes */}
            <div className="flex flex-wrap items-center gap-0">
                {nodes.map((node, i) => (
                    <div key={i} className="flex items-center">
                        {node.type === 'table' ? (
                            <div className="flex flex-col items-center">
                                {/* Table icon box */}
                                <div className="rounded-md border border-line bg-base px-4 py-2 text-center min-w-[80px]">
                                    <div className="text-xs font-mono text-ink/40 mb-0.5">TABLE</div>
                                    <div className="text-sm font-semibold text-ink font-mono">{node.name}</div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-0 mx-1">
                                {/* Arrow left */}
                                <div className="w-5 h-px bg-line relative">
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0
                                        border-t-4 border-b-4 border-l-4 border-transparent border-l-line" />
                                </div>
                                {/* JOIN badge */}
                                <div className={`flex flex-col items-center rounded-md border px-3 py-1.5 text-center ${joinMeta[node.name]?.color ?? 'bg-signal/10 border-signal/40 text-signal'}`}>
                                    <span className="text-xs font-mono font-semibold">{node.name}</span>
                                    {node.condition && (
                                        <span className="text-[10px] font-mono text-ink/50 mt-0.5 max-w-[120px] truncate">
                                            {node.condition}
                                        </span>
                                    )}
                                </div>
                                {/* Arrow right */}
                                <div className="w-5 h-px bg-line relative">
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0
                                        border-t-4 border-b-4 border-l-4 border-transparent border-l-line" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {/* Result node */}
                {nodes.length > 1 && (
                    <div className="flex items-center">
                        <div className="w-5 h-px bg-line relative">
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0
                                border-t-4 border-b-4 border-l-4 border-transparent border-l-line" />
                        </div>
                        <div className="rounded-md border border-accent/40 bg-accent-light px-4 py-2 text-center min-w-[80px]">
                            <div className="text-xs font-mono text-accent/60 mb-0.5">RESULT</div>
                            <div className="text-sm font-semibold text-accent font-mono">Set</div>
                        </div>
                    </div>
                )}
            </div>

            {/* ON conditions detail */}
            {joins.filter(j => j.on).length > 0 && (
                <div className="mt-4 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink/30 mb-2">Join Conditions</p>
                    {joins.filter(j => j.on).map((j, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <span className={`rounded px-2 py-0.5 text-xs font-mono font-semibold border ${joinMeta[j.type]?.color ?? 'bg-signal/10 border-signal/40 text-signal'}`}>
                                {j.type}
                            </span>
                            <span className="font-mono text-xs text-ink/60">{j.table}</span>
                            <span className="font-mono text-xs text-ink/30">ON</span>
                            <span className="font-mono text-xs text-ink/70 bg-base rounded px-2 py-0.5 border border-line">{j.on}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ── Clause breakdown badges ──────────────────────────────────────────────────
function ClauseBadges({ clauses }) {
    if (!clauses.length) return null;
    return (
        <div className="mt-4 rounded-lg border border-line bg-surface p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-ink/40 mb-3">Detected Clauses</p>
            <div className="flex flex-wrap gap-2">
                {clauses.map(clause => {
                    const m = CLAUSE_META[clause];
                    if (!m) return null;
                    return (
                        <span
                            key={clause}
                            className={`rounded-md border px-3 py-1 text-xs font-mono font-semibold ${m.bg} ${m.text} ${m.border}`}
                        >
                            {m.label}
                        </span>
                    );
                })}
            </div>
        </div>
    );
}

// ── Main tool ────────────────────────────────────────────────────────────────
export default function SqlVisualizerTool() {
    const [input, setInput] = useState(SAMPLE);
    const [dialect, setDialect] = useState('sql');
    const [formatted, setFormatted] = useState('');
    const [error, setError] = useState('');
    const [parsed, setParsed] = useState(null);
    const { downloadAsText } = useDownload();

    const handleFormat = async () => {
        if (!input.trim()) return;
        try {
            // Dynamically import sql-formatter to avoid SSR issues
            const { format } = await import('sql-formatter');
            const result = format(input, {
                language: dialect,
                keywordCase: 'upper',
                indentStyle: 'standard',
                linesBetweenQueries: 2,
            });
            setFormatted(result);
            setParsed(parseSqlQuery(result));
            setError('');
        } catch (e) {
            setError(e.message ?? 'Could not format — check your SQL syntax.');
            setFormatted('');
            setParsed(null);
        }
    };

    const handleReset = () => {
        setInput('');
        setFormatted('');
        setError('');
        setParsed(null);
    };

    const detectedClauses = useMemo(() => {
        if (!formatted) return [];
        const upper = formatted.toUpperCase();
        return CLAUSE_ORDER.filter(c =>
            new RegExp(`\\b${c.replace(/ /g, '\\s+')}\\b`).test(upper)
        );
    }, [formatted]);

    return (
        <div>
            {/* ── Controls ── */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
                <label className="text-xs font-mono uppercase tracking-wide text-ink/40" htmlFor="sql-dialect">
                    Dialect
                </label>
                <select
                    id="sql-dialect"
                    value={dialect}
                    onChange={e => setDialect(e.target.value)}
                    className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                    {DIALECTS.map(d => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                </select>
            </div>

            {/* ── Input ── */}
            <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="sql-input">
                Paste SQL
            </label>
            <textarea
                id="sql-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />

            {error && (
                <p className="mt-2 text-sm text-red-600 font-body">Error: {error}</p>
            )}

            {/* ── Actions ── */}
            <div className="mt-3 flex gap-2">
                <button
                    type="button"
                    onClick={handleFormat}
                    disabled={!input.trim()}
                    className="rounded-md bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Format & Visualize
                </button>
                <ResetButton onReset={handleReset} label="Clear" />
            </div>

            {/* ── Formatted output ── */}
            {formatted && (
                <ResultPanel
                    title="Formatted SQL"
                    actions={
                        <>
                            <CopyButton text={formatted} />
                            <DownloadButton onDownload={() => downloadAsText(formatted, 'query.sql', 'text/plain')} />
                        </>
                    }
                >
                    <div className="max-h-96 overflow-auto rounded-md bg-base p-3">
                        <HighlightedSQL sql={formatted} />
                    </div>
                </ResultPanel>
            )}

            {/* ── Clause badges ── */}
            {detectedClauses.length > 0 && (
                <ClauseBadges clauses={detectedClauses} />
            )}

            {/* ── Flow diagram ── */}
            {parsed && (parsed.tables.length > 0 || parsed.joins.length > 0) && (
                <FlowDiagram parsed={parsed} />
            )}
        </div>
    );
}