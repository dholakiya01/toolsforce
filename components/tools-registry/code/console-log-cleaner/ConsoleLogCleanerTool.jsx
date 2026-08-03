"use client";

import { useState, useCallback, useMemo } from "react";
import { useDownload } from "@/hooks/useDownload";
import CopyButton from "@/components/tool/CopyButton";
import DownloadButton from "@/components/tool/DownloadButton";
import ResetButton from "@/components/tool/ResetButton";
import ResultPanel from "@/components/tool/ResultPanel";

// ─── Console method definitions ──────────────────────────────────────────────
const CONSOLE_METHODS = [
    { id: "log", label: "console.log", color: "bg-blue-100 text-blue-700 border-blue-200" },
    { id: "error", label: "console.error", color: "bg-red-100 text-red-700 border-red-200" },
    { id: "warn", label: "console.warn", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    { id: "info", label: "console.info", color: "bg-sky-100 text-sky-700 border-sky-200" },
    { id: "dir", label: "console.dir", color: "bg-purple-100 text-purple-700 border-purple-200" },
    { id: "table", label: "console.table", color: "bg-teal-100 text-teal-700 border-teal-200" },
    { id: "debug", label: "console.debug", color: "bg-gray-100 text-gray-600 border-gray-200" },
    { id: "trace", label: "console.trace", color: "bg-orange-100 text-orange-700 border-orange-200" },
    { id: "group", label: "console.group", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    { id: "groupEnd", label: "console.groupEnd", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    { id: "groupCollapsed", label: "console.groupCollapsed", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    { id: "time", label: "console.time", color: "bg-lime-100 text-lime-700 border-lime-200" },
    { id: "timeEnd", label: "console.timeEnd", color: "bg-lime-100 text-lime-700 border-lime-200" },
    { id: "timeLog", label: "console.timeLog", color: "bg-lime-100 text-lime-700 border-lime-200" },
    { id: "count", label: "console.count", color: "bg-pink-100 text-pink-700 border-pink-200" },
    { id: "countReset", label: "console.countReset", color: "bg-pink-100 text-pink-700 border-pink-200" },
    { id: "assert", label: "console.assert", color: "bg-rose-100 text-rose-700 border-rose-200" },
    { id: "clear", label: "console.clear", color: "bg-gray-100 text-gray-500 border-gray-200" },
];

const SAMPLE_CODE = `import React, { useEffect, useState } from "react";

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    console.log("Fetching user:", userId);

    fetch(\`/api/users/\${userId}\`)
      .then((res) => {
        console.debug("Response status:", res.status);
        return res.json();
      })
      .then((data) => {
        console.dir(data);
        console.table(data.permissions);
        setUser(data);
        console.info("User loaded successfully");
      })
      .catch((err) => {
        console.error("Failed to fetch user:", err);
        console.trace("Stack trace:");
      });

    return () => {
      console.log("Cleanup for user:", userId);
    };
  }, [userId]);

  console.group("Render");
  console.warn("User state is:", user);
  console.groupEnd();

  console.time("render");
  const result = (
    <div className="profile">
      <h1>{user?.name ?? "Loading..."}</h1>
    </div>
  );
  console.timeEnd("render");
  console.count("renders");

  return result;
}

export default UserProfile;
`;

// ─── Clean logic ─────────────────────────────────────────────────────────────
function cleanConsole(code, selectedMethods, mode) {
    if (!code.trim()) return { cleaned: "", removed: [], stats: {} };

    const removed = [];
    const stats = {};

    // Build regex that matches full console.X(...) statements (single or multi-line)
    // Handles: optional leading whitespace, optional semicolon, optional trailing newline
    const methodPattern = selectedMethods.join("|");
    if (!methodPattern) return { cleaned: code, removed: [], stats: {} };

    // Match console.method(...) — handles nested parens up to depth 5
    const regex = new RegExp(
        `([ \\t]*)console\\.(${methodPattern})\\s*\\(([^)(]*(?:\\([^)(]*(?:\\([^)(]*(?:\\([^)(]*(?:\\([^)(]*\\))*[^)(]*\\))*[^)(]*\\))*[^)(]*\\))*[^)]*)\\)\\s*;?[\\r\\n]?`,
        "g"
    );

    const cleaned = code.replace(regex, (match, indent, method) => {
        removed.push({ method, line: match.trim() });
        stats[method] = (stats[method] || 0) + 1;

        if (mode === "comment") {
            // Comment out instead of remove
            return match.replace(/^([ \t]*)/m, `$1// [removed] `);
        }
        return "";
    });

    return { cleaned, removed, stats };
}

// ─── Stat badge ──────────────────────────────────────────────────────────────
function StatBadge({ method, count }) {
    const def = CONSOLE_METHODS.find((m) => m.id === method);
    const color = def?.color ?? "bg-gray-100 text-gray-600 border-gray-200";
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${color}`}>
            {def?.label ?? `console.${method}`}
            <span className="font-bold ml-0.5">{count}</span>
        </span>
    );
}

// ─── Main engine ─────────────────────────────────────────────────────────────
export default function ConsoleLogCleanerTool({ tool }) {
    const [code, setCode] = useState(SAMPLE_CODE);
    const [selected, setSelected] = useState(
        new Set(CONSOLE_METHODS.map((m) => m.id))
    );
    const [mode, setMode] = useState("remove"); // "remove" | "comment"
    const [showDiff, setShowDiff] = useState(false);

    const { download } = useDownload();

    // Toggle individual method
    const toggle = useCallback((id) => {
        setSelected((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const selectAll = () => setSelected(new Set(CONSOLE_METHODS.map((m) => m.id)));
    const selectNone = () => setSelected(new Set());

    const { cleaned, stats } = useMemo(
        () => cleanConsole(code, [...selected], mode),
        [code, selected, mode]
    );

    const totalRemoved = Object.values(stats).reduce((a, b) => a + b, 0);
    const hasResult = cleaned !== code && totalRemoved > 0;

    const handleReset = () => {
        setCode(SAMPLE_CODE);
        setSelected(new Set(CONSOLE_METHODS.map((m) => m.id)));
        setMode("remove");
        setShowDiff(false);
    };

    const handleDownload = () => {
        download(cleaned, "cleaned-code.js", "text/javascript");
    };

    // Simple diff: highlight removed lines
    const diffLines = useMemo(() => {
        if (!showDiff) return [];
        const origLines = code.split("\n");
        const cleanLines = cleaned.split("\n");
        const result = [];
        let ci = 0;
        for (let oi = 0; oi < origLines.length; oi++) {
            if (cleanLines[ci] === origLines[oi]) {
                result.push({ type: "same", text: origLines[oi] });
                ci++;
            } else {
                result.push({ type: "removed", text: origLines[oi] });
            }
        }
        return result;
    }, [showDiff, code, cleaned]);

    return (
        <div className="space-y-6">
            {/* ── Header strip ── */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-ink font-display">
                        Console Log Cleaner
                    </h2>
                    <p className="text-sm text-ink/50 mt-0.5">
                        Select which console methods to strip, then clean your code.
                    </p>
                </div>
                <ResetButton onClick={handleReset} />
            </div>

            {/* ── Method checkboxes ── */}
            <div className="bg-surface border border-line rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink">Console methods to clean</span>
                    <div className="flex gap-2">
                        <button
                            onClick={selectAll}
                            className="text-xs text-accent hover:underline font-medium"
                        >
                            Select all
                        </button>
                        <span className="text-ink/20">|</span>
                        <button
                            onClick={selectNone}
                            className="text-xs text-accent hover:underline font-medium"
                        >
                            None
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    {CONSOLE_METHODS.map((m) => {
                        const active = selected.has(m.id);
                        return (
                            <button
                                key={m.id}
                                onClick={() => toggle(m.id)}
                                className={`
                  inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium
                  transition-all duration-150 select-none
                  ${active ? m.color + " opacity-100" : "bg-base border-line text-ink/40 opacity-60"}
                `}
                            >
                                <span
                                    className={`w-3 h-3 rounded-sm border flex items-center justify-center transition-colors
                    ${active ? "bg-current border-current" : "border-ink/30 bg-transparent"}`}
                                >
                                    {active && (
                                        <svg className="w-2 h-2 text-white" viewBox="0 0 8 8" fill="none">
                                            <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                {m.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Mode toggle ── */}
            <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm font-medium text-ink">Action:</span>
                <div className="flex rounded-lg border border-line overflow-hidden text-sm">
                    {[
                        { id: "remove", label: "Remove lines" },
                        { id: "comment", label: "Comment out" },
                    ].map((opt) => (
                        <button
                            key={opt.id}
                            onClick={() => setMode(opt.id)}
                            className={`px-4 py-1.5 font-medium transition-colors ${mode === opt.id
                                ? "bg-accent text-white"
                                : "bg-surface text-ink/60 hover:bg-base"
                                }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <label className="flex items-center gap-2 ml-auto cursor-pointer">
                    <div
                        onClick={() => setShowDiff((v) => !v)}
                        className={`relative w-9 h-5 rounded-full transition-colors ${showDiff ? "bg-accent" : "bg-line"
                            }`}
                    >
                        <span
                            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showDiff ? "translate-x-4" : ""
                                }`}
                        />
                    </div>
                    <span className="text-sm text-ink/70">Show diff</span>
                </label>
            </div>

            {/* ── Input / Output ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Input */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-ink">Input code</label>
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        spellCheck={false}
                        placeholder="Paste your JavaScript / TypeScript code here…"
                        className="w-full h-96 p-4 font-mono text-xs bg-base border border-line rounded-xl resize-none
              focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent
              text-ink placeholder:text-ink/30 leading-relaxed"
                    />
                </div>

                {/* Output */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-ink">Cleaned output</label>
                        {hasResult && (
                            <span className="text-xs text-ink/40">
                                {totalRemoved} statement{totalRemoved !== 1 ? "s" : ""}{" "}
                                {mode === "comment" ? "commented" : "removed"}
                            </span>
                        )}
                    </div>

                    {showDiff && diffLines.length > 0 ? (
                        <div className="w-full h-96 overflow-auto p-4 font-mono text-xs bg-base border border-line rounded-xl leading-relaxed">
                            {diffLines.map((line, i) => (
                                <div
                                    key={i}
                                    className={`whitespace-pre ${line.type === "removed"
                                        ? "bg-red-50 text-red-500 line-through opacity-60"
                                        : "text-ink"
                                        }`}
                                >
                                    {line.text || "\u00A0"}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <textarea
                            value={cleaned}
                            readOnly
                            spellCheck={false}
                            placeholder="Cleaned code will appear here…"
                            className="w-full h-96 p-4 font-mono text-xs bg-base border border-line rounded-xl resize-none
                text-ink/80 placeholder:text-ink/30 leading-relaxed focus:outline-none"
                        />
                    )}
                </div>
            </div>

            {/* ── Stats panel ── */}
            {hasResult && (
                <ResultPanel>
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-ink">
                            {mode === "comment" ? "Commented out" : "Removed"} by type
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(stats).map(([method, count]) => (
                                <StatBadge key={method} method={method} count={count} />
                            ))}
                        </div>
                    </div>
                </ResultPanel>
            )}

            {/* ── Action buttons ── */}
            <div className="flex items-center gap-3 flex-wrap">
                <CopyButton text={cleaned} disabled={!cleaned} />
                <DownloadButton onClick={handleDownload} disabled={!cleaned} label="Download .js" />
            </div>
        </div>
    );
}