'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import ResetButton from '@/components/tool/ResetButton';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import { useCopy } from '@/hooks/useCopy';

const SAMPLES = {
  profile: {
    name: "John Doe",
    age: 30,
    isActive: true,
    hobbies: ["reading", "hiking", "coding"],
    address: {
      street: "123 Main St",
      city: "San Francisco",
      state: "CA",
      zip: "94105"
    },
    organization: null
  },
  directory: [
    {
      id: 101,
      name: "Alice Smith",
      department: "Engineering",
      role: "Frontend Engineer",
      skills: ["React", "Next.js", "Tailwind CSS"],
      contacts: {
        email: "alice@example.com",
        phone: "+1-555-0199"
      }
    },
    {
      id: 102,
      name: "Bob Jones",
      department: "Product",
      role: "Product Manager",
      skills: ["Product Strategy", "Agile", "User Research"],
      contacts: {
        email: "bob@example.com",
        phone: null
      }
    }
  ],
  ecommerce: {
    storeName: "TechGadgets",
    established: 2021,
    ratings: 4.8,
    features: {
      internationalShipping: true,
      membershipProgram: false
    },
    categories: ["Audio", "Computers", "Smart Home"],
    inventory: [
      {
        sku: "AUD-102",
        name: "Wireless ANC Headphones",
        price: 199.99,
        colors: ["matte_black", "platinum_silver"],
        specs: {
          batteryLifeHours: 35,
          bluetoothVersion: "5.2"
        },
        inStock: true
      },
      {
        sku: "CMP-409",
        name: "Mechanical Keyboard",
        price: 129.50,
        colors: ["rgb_white", "stealth_grey"],
        specs: {
          switchType: "linear_red",
          layout: "tenkeyless"
        },
        inStock: false
      }
    ]
  }
};

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text, search) {
  if (!search) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(search)})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === search.toLowerCase() ? (
          <span key={i} className="bg-signal/30 text-ink font-bold px-0.5 rounded">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}

function getAllPathsUpToDepth(val, targetDepth, currentPath = '$', currentDepth = 0) {
  let paths = {};
  if (currentDepth <= targetDepth) {
    paths[currentPath] = true;
  }
  if (val && typeof val === 'object' && currentDepth < targetDepth) {
    if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        Object.assign(paths, getAllPathsUpToDepth(item, targetDepth, `${currentPath}[${idx}]`, currentDepth + 1));
      });
    } else {
      Object.keys(val).forEach((key) => {
        const escapedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? `.${key}` : `["${key}"]`;
        Object.assign(paths, getAllPathsUpToDepth(val[key], targetDepth, `${currentPath}${escapedKey}`, currentDepth + 1));
      });
    }
  }
  return paths;
}

function getAllPaths(val, currentPath = '$') {
  let paths = {};
  paths[currentPath] = true;
  if (val && typeof val === 'object') {
    if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        Object.assign(paths, getAllPaths(item, `${currentPath}[${idx}]`));
      });
    } else {
      Object.keys(val).forEach((key) => {
        const escapedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? `.${key}` : `["${key}"]`;
        Object.assign(paths, getAllPaths(val[key], `${currentPath}${escapedKey}`));
      });
    }
  }
  return paths;
}

function findMatchesAndAncestors(val, query, currentPath = '$') {
  const matches = new Set();
  const ancestors = new Set();
  const q = query.toLowerCase();

  function search(node, path) {
    let nodeMatches = false;
    
    if (node === null) {
      if ('null'.includes(q)) nodeMatches = true;
    } else if (typeof node === 'object') {
      if (Array.isArray(node)) {
        node.forEach((item, idx) => {
          const matchChild = search(item, `${path}[${idx}]`);
          if (matchChild) nodeMatches = true;
        });
      } else {
        Object.keys(node).forEach((key) => {
          const escapedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? `.${key}` : `["${key}"]`;
          const childPath = `${path}${escapedKey}`;
          if (key.toLowerCase().includes(q)) {
            matches.add(childPath);
            nodeMatches = true;
          }
          const matchChild = search(node[key], childPath);
          if (matchChild) nodeMatches = true;
        });
      }
    } else {
      if (String(node).toLowerCase().includes(q)) {
        nodeMatches = true;
      }
    }

    if (nodeMatches) {
      matches.add(path);
      let parentPath = path;
      while (parentPath.includes('.') || parentPath.includes('[')) {
        if (parentPath.endsWith(']')) {
          parentPath = parentPath.substring(0, parentPath.lastIndexOf('['));
        } else {
          parentPath = parentPath.substring(0, parentPath.lastIndexOf('.'));
        }
        if (parentPath) ancestors.add(parentPath);
      }
    }

    return nodeMatches;
  }

  search(val, currentPath);
  return { matches, ancestors };
}

function TreeNode({
  name,
  value,
  path,
  depth,
  expanded,
  toggleExpand,
  searchQuery,
  matches,
  ancestors,
  options,
  copyPath,
  copiedPath,
}) {
  const isObject = value !== null && typeof value === 'object';
  const isArray = Array.isArray(value);
  const isExpanded = expanded[path] || (searchQuery && ancestors.has(path));

  const isKeyMatched = searchQuery && name.toLowerCase().includes(searchQuery.toLowerCase());
  const displayName = isArray ? (options.showIndices ? name : null) : name;

  if (isObject) {
    const keys = Object.keys(value);
    const sizeLabel = isArray
      ? `[${keys.length} item${keys.length !== 1 ? 's' : ''}]`
      : `{${keys.length} key${keys.length !== 1 ? 's' : ''}}`;

    const handleToggle = (e) => {
      e.stopPropagation();
      toggleExpand(path);
    };

    return (
      <div className="font-mono text-xs select-none">
        <div
          className="group flex items-center gap-1.5 py-1 px-2 rounded hover:bg-base/70 cursor-pointer transition-colors"
          onClick={handleToggle}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          <span className="text-ink/40 w-4 h-4 flex items-center justify-center">
            <svg
              className={`w-3 h-3 transition-transform duration-150 ${isExpanded ? 'rotate-90 text-accent' : 'rotate-0'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </span>

          {displayName !== null && (
            <span
              className="font-semibold text-ink/80 hover:text-accent transition-colors"
              title="Click to copy path"
              onClick={(e) => {
                e.stopPropagation();
                copyPath(path);
              }}
            >
              {isKeyMatched ? highlightText(name, searchQuery) : name}
              <span className="text-ink/40 font-normal">: </span>
            </span>
          )}

          {options.showTypes && (
            <span className="text-[9px] text-ink/40 px-1 py-0.5 rounded bg-base font-normal">
              {isArray ? 'array' : 'object'}
            </span>
          )}

          <span className="text-ink/50 font-medium">
            {isArray ? '[' : '{'}
          </span>

          {options.showSizes && (
            <span className="text-[10px] text-ink/40 font-normal italic ml-1">
              {sizeLabel}
            </span>
          )}

          <span
            className="opacity-0 group-hover:opacity-100 ml-auto bg-accent-light text-accent text-[10px] px-1.5 py-0.5 rounded transition-opacity cursor-copy select-none font-sans font-medium hover:bg-accent hover:text-white"
            onClick={(e) => {
              e.stopPropagation();
              copyPath(path);
            }}
          >
            {copiedPath === path ? 'Copied ✓' : 'Copy Path'}
          </span>
        </div>

        {isExpanded && (
          <div className="border-l border-line/60 ml-2.5 my-0.5">
            {isArray
              ? value.map((item, idx) => (
                  <TreeNode
                    key={`${path}[${idx}]`}
                    name={String(idx)}
                    value={item}
                    path={`${path}[${idx}]`}
                    depth={depth + 1}
                    expanded={expanded}
                    toggleExpand={toggleExpand}
                    searchQuery={searchQuery}
                    matches={matches}
                    ancestors={ancestors}
                    options={options}
                    copyPath={copyPath}
                    copiedPath={copiedPath}
                  />
                ))
              : keys.map((key) => {
                  const escapedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? `.${key}` : `["${key}"]`;
                  return (
                    <TreeNode
                      key={`${path}${escapedKey}`}
                      name={key}
                      value={value[key]}
                      path={`${path}${escapedKey}`}
                      depth={depth + 1}
                      expanded={expanded}
                      toggleExpand={toggleExpand}
                      searchQuery={searchQuery}
                      matches={matches}
                      ancestors={ancestors}
                      options={options}
                      copyPath={copyPath}
                      copiedPath={copiedPath}
                    />
                  );
                })}

            <div
              className="py-0.5 px-2 text-ink/50 font-medium select-none"
              style={{ paddingLeft: `${depth * 16 + 24}px` }}
            >
              {isArray ? ']' : '}'}
            </div>
          </div>
        )}
      </div>
    );
  }

  let valueColorClass = 'text-ink/80';
  let displayValue = String(value);

  if (value === null) {
    valueColorClass = 'text-ink/40 italic font-normal';
    displayValue = 'null';
  } else if (typeof value === 'boolean') {
    valueColorClass = 'text-signal font-semibold';
    displayValue = value ? 'true' : 'false';
  } else if (typeof value === 'number') {
    valueColorClass = 'text-accent font-semibold';
  } else if (typeof value === 'string') {
    valueColorClass = 'text-success';
    displayValue = `"${value}"`;
  }

  const isValMatched = searchQuery && String(value).toLowerCase().includes(searchQuery.toLowerCase());

  return (
    <div
      className="group flex items-center gap-1.5 py-1 px-2 rounded hover:bg-base/70 font-mono text-xs select-none transition-colors"
      style={{ paddingLeft: `${depth * 16 + 24}px` }}
    >
      {displayName !== null && (
        <span
          className="font-semibold text-ink/80 hover:text-accent transition-colors"
          title="Click to copy path"
          onClick={(e) => {
            e.stopPropagation();
            copyPath(path);
          }}
        >
          {isKeyMatched ? highlightText(name, searchQuery) : name}
          <span className="text-ink/40 font-normal">: </span>
        </span>
      )}

      {options.showTypes && (
        <span className="text-[9px] text-ink/40 px-1 py-0.5 rounded bg-base font-normal">
          {value === null ? 'null' : typeof value}
        </span>
      )}

      <span
        className={`${valueColorClass} break-all hover:underline cursor-pointer`}
        title="Click to copy value"
        onClick={(e) => {
          e.stopPropagation();
          copyPath(String(value));
        }}
      >
        {isValMatched ? highlightText(displayValue, searchQuery) : displayValue}
      </span>

      <span
        className="opacity-0 group-hover:opacity-100 ml-auto bg-accent-light text-accent text-[10px] px-1.5 py-0.5 rounded transition-opacity cursor-copy select-none font-sans font-medium hover:bg-accent hover:text-white"
        onClick={(e) => {
          e.stopPropagation();
          copyPath(path);
        }}
      >
        {copiedPath === path ? 'Copied ✓' : 'Copy Path'}
      </span>
    </div>
  );
}

export default function JsonTreeVisualizerTool() {
  const [input, setInput] = useState(JSON.stringify(SAMPLES.profile, null, 2));
  const [error, setError] = useState(null);
  const [parsedData, setParsedData] = useState(SAMPLES.profile);

  const [layoutMode, setLayoutMode] = useState('split'); // 'split' | 'editor' | 'tree'
  const [searchQuery, setSearchQuery] = useState('');
  const [expanded, setExpanded] = useState({ '$': true });
  
  const [options, setOptions] = useState({
    showTypes: true,
    showSizes: true,
    showIndices: true,
  });

  const { copy } = useCopy();
  const [copiedPath, setCopiedPath] = useState(null);

  const handleCopyPath = useCallback((path) => {
    copy(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 1500);
  }, [copy]);

  useEffect(() => {
    if (!input.trim()) {
      setError(null);
      setParsedData(null);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setParsedData(parsed);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, [input]);

  const toggleExpand = useCallback((path) => {
    setExpanded((prev) => ({
      ...prev,
      [path]: !prev[path],
    }));
  }, []);

  const handleExpandToDepth = (depth) => {
    if (!parsedData) return;
    const paths = getAllPathsUpToDepth(parsedData, depth);
    setExpanded(paths);
  };

  const handleExpandAll = () => {
    if (!parsedData) return;
    const paths = getAllPaths(parsedData);
    setExpanded(paths);
  };

  const handleCollapseAll = () => {
    setExpanded({ '$': true });
  };

  const handleLoadSample = (key) => {
    const data = SAMPLES[key];
    if (data) {
      const stringified = JSON.stringify(data, null, 2);
      setInput(stringified);
      const paths = getAllPathsUpToDepth(data, 2);
      setExpanded(paths);
    }
  };

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      setInput(content);
    };
    reader.onerror = () => {
      setError("Error reading file");
    };
    reader.readAsText(file);
  };

  const handleFormat = () => {
    try {
      if (!input.trim()) return;
      const parsed = JSON.parse(input);
      setInput(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const { matches, ancestors } = useMemo(() => {
    if (!searchQuery.trim() || !parsedData) {
      return { matches: new Set(), ancestors: new Set() };
    }
    return findMatchesAndAncestors(parsedData, searchQuery);
  }, [parsedData, searchQuery]);

  const toggleOption = (key) => {
    setOptions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="space-y-4">
      {/* Top Controls / Toolbar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border border-line bg-surface p-3.5 rounded-lg shadow-sm">
        {/* Sample Selectors */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-ink/50 font-medium">Samples:</span>
          <button
            type="button"
            onClick={() => handleLoadSample('profile')}
            className="rounded bg-base px-2.5 py-1 text-xs text-ink/80 hover:bg-accent-light hover:text-accent transition-colors font-medium border border-line/40"
          >
            Simple Profile
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample('directory')}
            className="rounded bg-base px-2.5 py-1 text-xs text-ink/80 hover:bg-accent-light hover:text-accent transition-colors font-medium border border-line/40"
          >
            User Directory
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample('ecommerce')}
            className="rounded bg-base px-2.5 py-1 text-xs text-ink/80 hover:bg-accent-light hover:text-accent transition-colors font-medium border border-line/40"
          >
            Web Store
          </button>
        </div>

        {/* View Mode Selectors */}
        <div className="flex items-center gap-1.5 self-end md:self-auto bg-base p-1 rounded-md border border-line/50">
          <button
            type="button"
            onClick={() => setLayoutMode('split')}
            className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
              layoutMode === 'split' ? 'bg-surface text-accent shadow-sm' : 'text-ink/60 hover:text-ink'
            }`}
          >
            Split View
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('editor')}
            className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
              layoutMode === 'editor' ? 'bg-surface text-accent shadow-sm' : 'text-ink/60 hover:text-ink'
            }`}
          >
            JSON Input
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('tree')}
            className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
              layoutMode === 'tree' ? 'bg-surface text-accent shadow-sm' : 'text-ink/60 hover:text-ink'
            }`}
          >
            Tree Viewer
          </button>
        </div>
      </div>

      {/* Main Panel grid */}
      <div className={`grid gap-5 ${layoutMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
        
        {/* Editor Box */}
        {(layoutMode === 'split' || layoutMode === 'editor') && (
          <div className={`flex flex-col gap-3.5 ${layoutMode === 'split' ? 'lg:col-span-5' : ''}`}>
            <div className="flex flex-col h-full border border-line bg-surface p-4 rounded-lg shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Paste JSON Raw Code</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFormat}
                    className="rounded bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent hover:bg-accent hover:text-white transition-colors border border-accent/20"
                  >
                    Format JSON
                  </button>
                  <ResetButton onReset={() => setInput('')} label="Clear" />
                </div>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your JSON text here..."
                rows={16}
                spellCheck={false}
                className="w-full flex-1 resize-none rounded-md border border-line bg-base p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent min-h-[300px]"
              />

              {error && (
                <div className="mt-3 rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium font-body flex items-start gap-2 animate-pulse">
                  <svg className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <span className="font-bold">Invalid JSON:</span> {error}
                  </div>
                </div>
              )}

              <div className="mt-4">
                <DragDropZone onFile={handleFile} accept=".json" hint="JSON documents only" />
              </div>
            </div>
          </div>
        )}

        {/* Tree Visualizer Box */}
        {(layoutMode === 'split' || layoutMode === 'tree') && (
          <div className={`flex flex-col gap-3.5 ${layoutMode === 'split' ? 'lg:col-span-7' : ''}`}>
            <div className="flex flex-col h-full border border-line bg-surface p-4 rounded-lg shadow-sm">
              
              {/* Toolbar Actions inside Visualizer */}
              <div className="mb-4 space-y-3.5 pb-3.5 border-b border-line/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-ink">Interactive Tree Visualizer</span>
                  
                  {/* Depth Controls */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleCollapseAll}
                      className="rounded bg-base px-2 py-1 text-[11px] font-semibold text-ink/80 hover:bg-line transition-colors border border-line/40"
                    >
                      Collapse All
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExpandToDepth(1)}
                      className="rounded bg-base px-2 py-1 text-[11px] font-semibold text-ink/80 hover:bg-line transition-colors border border-line/40"
                    >
                      Depth 1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExpandToDepth(2)}
                      className="rounded bg-base px-2 py-1 text-[11px] font-semibold text-ink/80 hover:bg-line transition-colors border border-line/40"
                    >
                      Depth 2
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExpandToDepth(3)}
                      className="rounded bg-base px-2 py-1 text-[11px] font-semibold text-ink/80 hover:bg-line transition-colors border border-line/40"
                    >
                      Depth 3
                    </button>
                    <button
                      type="button"
                      onClick={handleExpandAll}
                      className="rounded bg-accent/10 px-2 py-1 text-[11px] font-semibold text-accent hover:bg-accent hover:text-white transition-colors border border-accent/20"
                    >
                      Expand All
                    </button>
                  </div>
                </div>

                {/* Search query box */}
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-ink/30">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search keys, values, or attributes..."
                    className="w-full rounded-md border border-line bg-base pl-9 pr-4 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-ink/40 hover:text-ink"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Checkboxes Options */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink/60">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.showTypes}
                      onChange={() => toggleOption('showTypes')}
                      className="rounded text-accent focus:ring-accent w-3.5 h-3.5 border-line"
                    />
                    Show Data Types
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.showSizes}
                      onChange={() => toggleOption('showSizes')}
                      className="rounded text-accent focus:ring-accent w-3.5 h-3.5 border-line"
                    />
                    Show Item Count/Sizes
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.showIndices}
                      onChange={() => toggleOption('showIndices')}
                      className="rounded text-accent focus:ring-accent w-3.5 h-3.5 border-line"
                    />
                    Show Array Indices
                  </label>
                </div>
              </div>

              {/* Rendering Tree Root */}
              <div className="flex-1 overflow-auto rounded-md bg-base p-4 min-h-[300px] max-h-[550px] border border-line/40">
                {parsedData ? (
                  <TreeNode
                    name="root"
                    value={parsedData}
                    path="$"
                    depth={0}
                    expanded={expanded}
                    toggleExpand={toggleExpand}
                    searchQuery={searchQuery}
                    matches={matches}
                    ancestors={ancestors}
                    options={options}
                    copyPath={handleCopyPath}
                    copiedPath={copiedPath}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-16 text-center text-ink/40">
                    <svg className="w-10 h-10 mb-2 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    <p className="text-xs font-semibold">No JSON data loaded</p>
                    <p className="text-[11px] mt-0.5">Please paste standard valid JSON on the left panel.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
