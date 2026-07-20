'use client';
import { useState, useMemo, useCallback, useEffect } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';

const SAMPLE = JSON.stringify(
  {
    id: 1,
    name: 'Ada Lovelace',
    active: true,
    score: 98.5,
    address: { city: 'London', zip: 'SW1', geo: { lat: 51.5, lng: -0.12 } },
    tags: ['math', 'computing', 'pioneer'],
    metadata: null,
  },
  null,
  2
);

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function valueClass(type) {
  switch (type) {
    case 'string':
      return 'text-success';
    case 'number':
      return 'text-accent';
    case 'boolean':
      return 'text-signal';
    case 'null':
      return 'text-ink/40';
    default:
      return 'text-ink';
  }
}

function formatPrimitive(value, type) {
  if (type === 'string') return `"${value}"`;
  if (type === 'null') return 'null';
  return String(value);
}

function entriesOf(value, type) {
  return type === 'array' ? value.map((v, i) => [i, v]) : Object.entries(value);
}

function collectAllPaths(value, path, acc) {
  const type = typeOf(value);
  if (type === 'object' || type === 'array') {
    acc.add(path);
    entriesOf(value, type).forEach(([k, v]) => collectAllPaths(v, `${path}.${k}`, acc));
  }
  return acc;
}

function Highlight({ text, term }) {
  const str = String(text);
  if (!term) return str;
  const idx = str.toLowerCase().indexOf(term.toLowerCase());
  if (idx === -1) return str;
  return (
    <>
      {str.slice(0, idx)}
      <mark className="rounded bg-signal/40 px-0.5 text-ink">{str.slice(idx, idx + term.length)}</mark>
      {str.slice(idx + term.length)}
    </>
  );
}

function TreeNode({ nodeKey, value, path, expandedPaths, toggleExpand, searchTerm }) {
  const type = typeOf(value);
  const isContainer = type === 'object' || type === 'array';

  if (!isContainer) {
    return (
      <div className="flex items-start gap-1 py-0.5 pl-5 font-mono text-xs">
        {nodeKey !== null && (
          <span className="text-ink/50">
            <Highlight text={nodeKey} term={searchTerm} />:
          </span>
        )}
        <span className={valueClass(type)}>
          <Highlight text={formatPrimitive(value, type)} term={searchTerm} />
        </span>
      </div>
    );
  }

  const isExpanded = expandedPaths.has(path);
  const entries = entriesOf(value, type);
  const openBracket = type === 'array' ? '[' : '{';
  const closeBracket = type === 'array' ? ']' : '}';
  const countLabel = `${entries.length} ${
    type === 'array' ? (entries.length === 1 ? 'item' : 'items') : entries.length === 1 ? 'key' : 'keys'
  }`;

  return (
    <div className="font-mono text-xs">
      <button
        type="button"
        onClick={() => toggleExpand(path)}
        className="flex w-full items-center gap-1 rounded py-0.5 pl-1 text-left hover:bg-surface"
      >
        <span className="inline-block w-3 text-ink/40">{isExpanded ? '▾' : '▸'}</span>
        {nodeKey !== null && (
          <span className="text-ink/50">
            <Highlight text={nodeKey} term={searchTerm} />:
          </span>
        )}
        <span className="text-ink/40">{openBracket}</span>
        {!isExpanded && (
          <>
            <span className="italic text-ink/30">{countLabel}</span>
            <span className="text-ink/40">{closeBracket}</span>
          </>
        )}
      </button>

      {isExpanded && (
        <div className="ml-3 border-l border-line pl-2">
          {entries.map(([k, v]) => (
            <TreeNode
              key={k}
              nodeKey={k}
              value={v}
              path={`${path}.${k}`}
              expandedPaths={expandedPaths}
              toggleExpand={toggleExpand}
              searchTerm={searchTerm}
            />
          ))}
          <div className="pl-1 text-ink/40">{closeBracket}</div>
        </div>
      )}
    </div>
  );
}

export default function JsonTreeVisualizerTool() {
  const [input, setInput] = useState(SAMPLE);
  const [expandedPaths, setExpandedPaths] = useState(() => new Set(['root']));
  const [searchTerm, setSearchTerm] = useState('');

  const { parsed, error } = useMemo(() => {
    if (!input.trim()) return { parsed: null, error: null };
    try {
      return { parsed: JSON.parse(input), error: null };
    } catch (err) {
      return { parsed: null, error: err.message };
    }
  }, [input]);

  // Expand root + first level whenever the input changes and parses.
  useEffect(() => {
    if (parsed === null) return;
    const initial = new Set(['root']);
    const type = typeOf(parsed);
    if (type === 'object' || type === 'array') {
      entriesOf(parsed, type).forEach(([k, v]) => {
        const t = typeOf(v);
        if (t === 'object' || t === 'array') initial.add(`root.${k}`);
      });
    }
    setExpandedPaths(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  // Auto-expand branches that contain a search match.
  useEffect(() => {
    if (!searchTerm.trim() || parsed === null) return;
    const term = searchTerm.toLowerCase();
    const matchPaths = new Set();

    const walk = (value, path, key) => {
      const type = typeOf(value);
      const keyMatches = key !== null && String(key).toLowerCase().includes(term);

      if (type === 'object' || type === 'array') {
        let childMatched = false;
        entriesOf(value, type).forEach(([k, v]) => {
          if (walk(v, `${path}.${k}`, k)) childMatched = true;
        });
        if (childMatched || keyMatches) {
          matchPaths.add(path);
          return true;
        }
        return false;
      }

      return keyMatches || String(value).toLowerCase().includes(term);
    };

    walk(parsed, 'root', null);
    setExpandedPaths((prev) => new Set([...prev, ...matchPaths]));
  }, [searchTerm, parsed]);

  const toggleExpand = useCallback((path) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  const expandAll = () => {
    if (parsed === null) return;
    setExpandedPaths(collectAllPaths(parsed, 'root', new Set()));
  };

  const collapseAll = () => setExpandedPaths(new Set());

  const stats = useMemo(() => {
    if (parsed === null) return null;
    let nodeCount = 0;
    let maxDepth = 0;
    const walk = (value, depth) => {
      nodeCount += 1;
      maxDepth = Math.max(maxDepth, depth);
      const type = typeOf(value);
      if (type === 'object' || type === 'array') {
        entriesOf(value, type).forEach(([, v]) => walk(v, depth + 1));
      }
    };
    walk(parsed, 1);
    return { nodeCount, maxDepth };
  }, [parsed]);

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="tree-json-input">
        Paste JSON
      </label>
      <textarea
        id="tree-json-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={8}
        spellCheck={false}
        className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
      />

      {error && <p className="mt-2 text-sm text-red-600 font-body">Invalid JSON: {error}</p>}

      {parsed !== null && (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search keys or values…"
              className="min-w-[10rem] flex-1 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="button"
              onClick={expandAll}
              className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
            >
              Collapse all
            </button>
          </div>

          {stats && (
            <p className="mt-2 text-xs text-ink/40 font-mono">
              {stats.nodeCount} nodes · {stats.maxDepth} levels deep
            </p>
          )}

          <ResultPanel title="Tree" actions={<CopyButton text={JSON.stringify(parsed, null, 2)} label="Copy JSON" />}>
            <div className="max-h-[32rem] overflow-auto rounded-md bg-base p-3">
              <TreeNode
                nodeKey={null}
                value={parsed}
                path="root"
                expandedPaths={expandedPaths}
                toggleExpand={toggleExpand}
                searchTerm={searchTerm}
              />
            </div>
          </ResultPanel>
        </>
      )}
    </div>
  );
}