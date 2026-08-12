"use client";

import { useState, useMemo, useEffect } from "react";
import CopyButton from "@/components/tool/CopyButton";
import DownloadButton from "@/components/tool/DownloadButton";
import ResetButton from "@/components/tool/ResetButton";
import ResultPanel from "@/components/tool/ResultPanel";
import { useCopy } from "@/hooks/useCopy";

import {
    PRESETS,
    FIELD_CONFIGS,
    MONTHS,
    DAYS,
    validateCron,
    cronToEnglish,
    getNextRuns,
    formatRunDate,
    buildExportText,
    parseFieldState,
} from "@/utils/cronUtils";

// ─── FieldBuilder ─────────────────────────────────────────────────────────────
// Controlled by `value` from parent. Re-derives local state whenever `value`
// changes (e.g. when a preset is loaded), so the UI always stays in sync.

function FieldBuilder({ label, description, value, onChange, min, max, stepAllowed = true, names }) {
    const derived = parseFieldState(value, min, max);

    const [mode, setMode] = useState(derived.mode);
    const [stepVal, setStepVal] = useState(derived.stepVal);
    const [rangeA, setRangeA] = useState(derived.rangeA);
    const [rangeB, setRangeB] = useState(derived.rangeB);
    const [specific, setSpecific] = useState(derived.specific);

    // Sync local state when parent value changes (preset load / reset)
    useEffect(() => {
        const d = parseFieldState(value, min, max);
        setMode(d.mode);
        setStepVal(d.stepVal);
        setRangeA(d.rangeA);
        setRangeB(d.rangeB);
        setSpecific(d.specific);
    }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

    const emit = (m, sp, ra, rb, sc) => {
        const mode_ = m ?? mode;
        const sp_ = sp ?? stepVal;
        const ra_ = ra ?? rangeA;
        const rb_ = rb ?? rangeB;
        const sc_ = sc ?? specific;

        if (mode_ === "every") return onChange("*");
        if (mode_ === "step") return onChange(`*/${sp_ || 1}`);
        if (mode_ === "range") return onChange(`${ra_}-${rb_}`);
        if (mode_ === "specific") return onChange(sc_.length ? sc_.sort((a, b) => a - b).join(",") : String(min));
    };

    const switchMode = (m) => { setMode(m); emit(m); };

    const toggleSpecific = (n) => {
        const next = specific.includes(n)
            ? specific.filter((x) => x !== n)
            : [...specific, n];
        setSpecific(next);
        emit("specific", null, null, null, next);
    };

    const itemLabel = (n) => (names ? names[n - min] : String(n));

    const modeBtn = (m, txt) => (
        <button
            key={m}
            onClick={() => switchMode(m)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${mode === m
                ? "bg-accent text-white shadow-sm"
                : "bg-surface text-ink/60 hover:text-ink border border-line"
                }`}
        >
            {txt}
        </button>
    );

    return (
        <div className="rounded-xl border border-line bg-base p-4 space-y-3">
            <div>
                <p className="text-sm font-semibold text-ink">{label}</p>
                <p className="text-xs text-ink/50 mt-0.5">{description}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
                {modeBtn("every", "Every")}
                {stepAllowed && modeBtn("step", "Every N")}
                {modeBtn("range", "Range")}
                {modeBtn("specific", "Pick")}
            </div>

            {mode === "every" && (
                <p className="text-xs text-ink/50 italic">All {label.toLowerCase()}s will match.</p>
            )}

            {mode === "step" && stepAllowed && (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-ink/60">Every</span>
                    <input
                        type="number"
                        min={1}
                        max={max}
                        value={stepVal}
                        onChange={(e) => {
                            setStepVal(e.target.value);
                            emit("step", e.target.value);
                        }}
                        className="w-16 border border-line rounded-md px-2 py-1 text-sm text-ink bg-surface focus:outline-none focus:border-accent"
                    />
                    <span className="text-sm text-ink/60">{label.toLowerCase()}(s)</span>
                </div>
            )}

            {mode === "range" && (
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-ink/60">From</span>
                    <select
                        value={rangeA}
                        onChange={(e) => { setRangeA(e.target.value); emit("range", null, e.target.value, rangeB); }}
                        className="border border-line rounded-md px-2 py-1 text-sm bg-surface text-ink focus:outline-none focus:border-accent"
                    >
                        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
                            <option key={n} value={n}>{itemLabel(n)}</option>
                        ))}
                    </select>
                    <span className="text-sm text-ink/60">to</span>
                    <select
                        value={rangeB}
                        onChange={(e) => { setRangeB(e.target.value); emit("range", null, rangeA, e.target.value); }}
                        className="border border-line rounded-md px-2 py-1 text-sm bg-surface text-ink focus:outline-none focus:border-accent"
                    >
                        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
                            <option key={n} value={n}>{itemLabel(n)}</option>
                        ))}
                    </select>
                </div>
            )}

            {mode === "specific" && (
                <>
                    {specific.length === 0 && (
                        <p className="text-xs text-amber-500 font-medium">Pick at least one value below.</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
                            <button
                                key={n}
                                onClick={() => toggleSpecific(n)}
                                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${specific.includes(n)
                                    ? "bg-accent text-white"
                                    : "bg-surface text-ink/60 border border-line hover:border-accent hover:text-ink"
                                    }`}
                            >
                                {itemLabel(n)}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

// ─── Copy Description Button ──────────────────────────────────────────────────
// Thin wrapper that uses useCopy directly — avoids passing prop into CopyButton
// which only accepts a `value` string (shared component, not modified).

function CopyDescButton({ text }) {
    const { copied, copy } = useCopy();
    return (
        <button
            onClick={() => copy(text)}
            title="Copy plain-English description"
            className={`text-xs font-medium px-2.5 py-1 rounded-md border transition-all ${copied
                ? "bg-accent/10 text-accent border-accent/30"
                : "bg-surface text-ink/50 border-line hover:border-accent hover:text-ink"
                }`}
        >
            {copied ? "Copied!" : "Copy text"}
        </button>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────

const DEFAULT_FIELDS = { min: "0", hour: "9", dom: "*", month: "*", dow: "1" };

export default function CronSchedulerTool() {
    const [fields, setFields] = useState(DEFAULT_FIELDS);
    const [rawExpr, setRawExpr] = useState("");
    const [rawMode, setRawMode] = useState(false);
    const [activeTab, setActiveTab] = useState("builder");

    const expression = useMemo(() => {
        if (rawMode) return rawExpr.trim();
        return `${fields.min} ${fields.hour} ${fields.dom} ${fields.month} ${fields.dow}`;
    }, [fields, rawMode, rawExpr]);

    const validationError = useMemo(() => validateCron(expression), [expression]);
    const englishDesc = useMemo(() => (validationError ? null : cronToEnglish(expression)), [expression, validationError]);
    const nextRuns = useMemo(() => (validationError ? [] : getNextRuns(expression, 6)), [expression, validationError]);

    const exportContent = useMemo(
        () => (!validationError ? buildExportText(expression, englishDesc, nextRuns) : ""),
        [expression, englishDesc, nextRuns, validationError]
    );

    const setField = (key) => (val) => setFields((prev) => ({ ...prev, [key]: val }));

    const loadPreset = (expr) => {
        const p = expr.trim().split(/\s+/);
        setFields({ min: p[0], hour: p[1], dom: p[2], month: p[3], dow: p[4] });
        setRawExpr(expr);
        setRawMode(false);
        setActiveTab("builder");
    };

    const reset = () => {
        setFields(DEFAULT_FIELDS);
        setRawExpr("");
        setRawMode(false);
        setActiveTab("builder");
    };

    const switchTab = (id) => {
        setActiveTab(id);
        setRawMode(id === "raw");
    };

    return (
        <div className="min-h-screen bg-base font-body">

            {/* Header */}
            <div className="border-b border-line bg-surface px-6 py-5">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="font-display text-xl font-bold text-ink tracking-tight">Cron Job Scheduler</h1>
                        <p className="text-sm text-ink/50 mt-0.5">Build a schedule visually — no cron knowledge needed</p>
                    </div>
                    <ResetButton onClick={reset} />
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

                {/* Plain-English banner */}
                <div className={`rounded-xl p-5 border transition-all ${validationError ? "bg-red-50 border-red-200" : "bg-accent/5 border-accent/20"
                    }`}>
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest mb-1.5 text-ink/40">
                                {validationError ? "Issue found" : "In plain English"}
                            </p>
                            <p className={`text-lg font-display font-semibold leading-snug ${validationError ? "text-red-600" : "text-ink"
                                }`}>
                                {validationError ? `⚠️ ${validationError}` : `✦ ${englishDesc}`}
                            </p>
                        </div>
                        {!validationError && englishDesc && (
                            <div className="flex-shrink-0 mt-0.5">
                                <CopyDescButton text={englishDesc} />
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">

                    {/* ── Left: Builder ── */}
                    <div className="space-y-4">

                        {/* Tab switcher */}
                        <div className="flex gap-1 p-1 bg-surface rounded-xl border border-line w-fit">
                            {[
                                ["builder", "Visual Builder"],
                                ["presets", "Quick Presets"],
                                ["raw", "Raw Expression"],
                            ].map(([id, label]) => (
                                <button
                                    key={id}
                                    onClick={() => switchTab(id)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === id
                                        ? "bg-white shadow-sm text-ink border border-line"
                                        : "text-ink/50 hover:text-ink"
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {/* Visual Builder */}
                        {activeTab === "builder" && (
                            <div className="space-y-3">
                                {FIELD_CONFIGS.map((cfg) => (
                                    <FieldBuilder
                                        key={cfg.key}
                                        label={cfg.label}
                                        description={cfg.description}
                                        value={fields[cfg.key]}
                                        onChange={setField(cfg.key)}
                                        min={cfg.min}
                                        max={cfg.max}
                                        stepAllowed={cfg.stepAllowed}
                                        names={cfg.names}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Quick Presets */}
                        {activeTab === "presets" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {PRESETS.map((p) => (
                                    <button
                                        key={p.expr}
                                        onClick={() => loadPreset(p.expr)}
                                        className="flex items-center gap-3 p-4 rounded-xl border border-line bg-surface hover:border-accent hover:bg-accent/5 transition-all text-left group"
                                    >
                                        <span className="text-2xl">{p.icon}</span>
                                        <div>
                                            <p className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                                                {p.label}
                                            </p>
                                            <p className="text-xs text-ink/40 font-mono mt-0.5">{p.expr}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Raw Expression */}
                        {activeTab === "raw" && (
                            <div className="rounded-xl border border-line bg-base p-5 space-y-4">
                                <div>
                                    <p className="text-sm font-semibold text-ink mb-1">Enter cron expression</p>
                                    <p className="text-xs text-ink/50">
                                        Five fields separated by spaces: minute · hour · day-of-month · month · day-of-week
                                    </p>
                                </div>
                                <input
                                    value={rawExpr}
                                    onChange={(e) => setRawExpr(e.target.value)}
                                    placeholder="e.g.  0 9 * * 1-5"
                                    spellCheck={false}
                                    className="w-full font-mono text-base px-4 py-3 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:border-accent placeholder:text-ink/30"
                                />
                                <div className="grid grid-cols-5 gap-1 text-center">
                                    {["MIN", "HOUR", "DOM", "MON", "DOW"].map((f) => (
                                        <div key={f} className="text-[10px] font-bold tracking-widest text-ink/30 bg-surface rounded py-1">
                                            {f}
                                        </div>
                                    ))}
                                </div>
                                <div className="rounded-lg bg-surface border border-line p-3 space-y-1.5 text-xs text-ink/60">
                                    <p><span className="font-mono font-semibold text-ink/80">*</span> — every value</p>
                                    <p><span className="font-mono font-semibold text-ink/80">*/N</span> — every N <span className="text-ink/40">(e.g. <span className="font-mono">*/5</span> = every 5 minutes)</span></p>
                                    <p><span className="font-mono font-semibold text-ink/80">A-B</span> — range <span className="text-ink/40">(e.g. <span className="font-mono">1-5</span> = Mon–Fri)</span></p>
                                    <p><span className="font-mono font-semibold text-ink/80">A,B,C</span> — specific values <span className="text-ink/40">(e.g. <span className="font-mono">1,15</span> = 1st &amp; 15th)</span></p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Right: Output ── */}
                    <div className="space-y-4">

                        {/* Expression */}
                        <ResultPanel title="Cron Expression">
                            <div className="flex items-center justify-between gap-3">
                                <p className={`font-mono text-xl font-bold tracking-widest ${validationError ? "text-red-400" : "text-accent"
                                    }`}>
                                    {expression || "* * * * *"}
                                </p>
                                {/* CopyButton receives the value string — hook lives inside shared component */}
                                <CopyButton text={expression || "* * * * *"} />
                            </div>

                            {/* Labeled breakdown */}
                            <div className="grid grid-cols-5 gap-1 mt-3">
                                {(expression || "* * * * *").split(/\s+/).map((part, i) => (
                                    <div key={i} className="text-center">
                                        <div className="font-mono text-xs font-bold text-ink bg-surface border border-line rounded py-1.5 px-1 break-all">
                                            {part}
                                        </div>
                                        <div className="text-[9px] uppercase tracking-widest text-ink/40 mt-1">
                                            {["Min", "Hour", "DOM", "Mon", "DoW"][i]}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Download */}
                            {!validationError && (
                                <div className="mt-3 pt-3 border-t border-line flex justify-end">
                                    <DownloadButton
                                        content={exportContent}
                                        filename="cron-schedule.txt"
                                        mimeType="text/plain"
                                        label="Download .txt"
                                    />
                                </div>
                            )}
                        </ResultPanel>

                        {/* Next runs */}
                        <ResultPanel title="Next 6 Scheduled Runs">
                            {nextRuns.length === 0 ? (
                                <p className="text-sm text-ink/40 italic">Fix the expression to see upcoming runs.</p>
                            ) : (
                                <ol className="space-y-2">
                                    {nextRuns.map((d, i) => (
                                        <li key={i} className="flex items-center gap-3">
                                            <span className="w-5 h-5 rounded-full bg-accent/10 text-accent text-xs font-bold flex items-center justify-center flex-shrink-0">
                                                {i + 1}
                                            </span>
                                            <span className="text-sm text-ink">{formatRunDate(d)}</span>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </ResultPanel>

                        {/* Field reference */}
                        <ResultPanel title="Field Reference">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="text-ink/40 uppercase tracking-widest text-[9px]">
                                        <th className="text-left pb-2">Field</th>
                                        <th className="text-left pb-2">Allowed values</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {[
                                        ["Minute", "0 – 59"],
                                        ["Hour", "0 – 23"],
                                        ["Day of Month", "1 – 31"],
                                        ["Month", "1 – 12"],
                                        ["Day of Week", "0 – 7 (0 & 7 = Sun)"],
                                    ].map(([f, v]) => (
                                        <tr key={f}>
                                            <td className="py-1.5 font-semibold text-ink/70 pr-3">{f}</td>
                                            <td className="py-1.5 font-mono text-ink/50">{v}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </ResultPanel>

                    </div>
                </div>
            </div>
        </div>
    );
}