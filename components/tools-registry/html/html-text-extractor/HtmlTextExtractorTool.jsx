"use client";

import { useState, useCallback, useMemo } from "react";
import CopyButton from "@/components/tool/CopyButton";
import DownloadButton from "@/components/tool/DownloadButton";
import ResetButton from "@/components/tool/ResetButton";
import ResultPanel from "@/components/tool/ResultPanel";
import { useDownload } from "@/hooks/useDownload";

// ─── Sample HTML ──────────────────────────────────────────────────────────────
const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Sample Page</title>
  <style>
    body { font-family: sans-serif; color: #333; }
    .hidden { display: none; }
  </style>
  <script>
    console.log("This script block should be removed");
    document.addEventListener("DOMContentLoaded", () => {
      document.querySelector("h1").textContent = "Hello!";
    });
  </script>
</head>
<body>
  <header>
    <h1>Welcome to ToolsForce</h1>
    <nav>
      <a href="/home">Home</a>
      <a href="/tools">Tools</a>
      <a href="/about">About</a>
    </nav>
  </header>

  <main>
    <section class="hero">
      <h2>Build faster with the right tools</h2>
      <p>ToolsForce is a collection of free, browser-based developer utilities — no sign-up, no server, no friction.</p>
    </section>

    <section class="features">
      <h3>What you can do</h3>
      <ul>
        <li>Format and validate JSON</li>
        <li>Visualise SQL table relationships</li>
        <li>Generate beautiful code screenshots</li>
        <li>Clean debug console logs</li>
      </ul>
    </section>

    <blockquote cite="https://example.com">
      "The best tool is the one you actually reach for."
    </blockquote>

    <table>
      <thead>
        <tr><th>Tool</th><th>Category</th></tr>
      </thead>
      <tbody>
        <tr><td>SQL Visualizer</td><td>Code</td></tr>
        <tr><td>JSON Formatter</td><td>Code</td></tr>
      </tbody>
    </table>
  </main>

  <footer>
    <p>&copy; 2025 ToolsForce. All rights reserved.</p>
    <p>Contact: <a href="mailto:hello@toolsforce.dev">hello@toolsforce.dev</a></p>
  </footer>
</body>
</html>`;

// ─── Extraction options ───────────────────────────────────────────────────────
const PRESERVE_OPTIONS = [
    { id: "lineBreaks", label: "Preserve line breaks", default: true },
    { id: "links", label: "Extract link URLs", default: false },
    { id: "altText", label: "Include image alt text", default: true },
    { id: "tableLayout", label: "Preserve table structure", default: false },
    { id: "skipScript", label: "Strip <script> blocks", default: true },
    { id: "skipStyle", label: "Strip <style> blocks", default: true },
    { id: "skipComments", label: "Strip HTML comments", default: true },
    { id: "collapseWS", label: "Collapse whitespace", default: true },
];

// ─── Core extractor ───────────────────────────────────────────────────────────
function extractText(html, opts) {
    if (!html.trim()) return "";

    let processed = html;

    // Strip comments
    if (opts.skipComments) {
        processed = processed.replace(/<!--[\s\S]*?-->/g, "");
    }

    // Strip <script> blocks
    if (opts.skipScript) {
        processed = processed.replace(/<script[\s\S]*?<\/script>/gi, "");
    }

    // Strip <style> blocks
    if (opts.skipStyle) {
        processed = processed.replace(/<style[\s\S]*?<\/style>/gi, "");
    }

    // Extract link URLs if requested
    if (opts.links) {
        processed = processed.replace(/<a\s[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi,
            (_, href, inner) => `${inner.replace(/<[^>]+>/g, "")} [${href}]`
        );
    }

    // Include image alt text
    if (opts.altText) {
        processed = processed.replace(/<img[^>]*alt=["']([^"']*)["'][^>]*\/?>/gi, " $1 ");
    } else {
        processed = processed.replace(/<img[^>]*>/gi, "");
    }

    // Simple table structure
    if (opts.tableLayout) {
        processed = processed.replace(/<tr[^>]*>/gi, "\n");
        processed = processed.replace(/<\/tr>/gi, "");
        processed = processed.replace(/<t[hd][^>]*>/gi, " | ");
        processed = processed.replace(/<\/t[hd]>/gi, "");
        processed = processed.replace(/<\/table>/gi, "\n");
    }

    // Block-level elements → newlines
    if (opts.lineBreaks) {
        processed = processed.replace(/<\/(p|div|h[1-6]|li|blockquote|section|article|header|footer|main|nav|aside|figure|figcaption|pre|address)>/gi, "\n");
        processed = processed.replace(/<(br)\s*\/?>/gi, "\n");
        processed = processed.replace(/<(hr)\s*\/?>/gi, "\n---\n");
        processed = processed.replace(/<li[^>]*>/gi, "\n• ");
    }

    // Strip remaining tags
    processed = processed.replace(/<[^>]+>/g, "");

    // Decode HTML entities
    processed = processed
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&apos;/g, "'")
        .replace(/&nbsp;/g, " ")
        .replace(/&copy;/g, "©")
        .replace(/&reg;/g, "®")
        .replace(/&trade;/g, "™")
        .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code)))
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

    // Collapse whitespace
    if (opts.collapseWS) {
        processed = processed
            .replace(/[ \t]+/g, " ")           // collapse horizontal space
            .replace(/\n[ \t]+/g, "\n")        // trim line-start spaces
            .replace(/[ \t]+\n/g, "\n")        // trim line-end spaces
            .replace(/\n{3,}/g, "\n\n")        // max 2 consecutive blank lines
            .trim();
    }

    return processed;
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function getStats(html, text) {
    const tagCount = (html.match(/<[^>]+>/g) || []).length;
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const charCount = text.length;
    const lineCount = text.split("\n").filter((l) => l.trim()).length;
    return { tagCount, wordCount, charCount, lineCount };
}

// ─── Toggle pill ──────────────────────────────────────────────────────────────
function OptionToggle({ id, label, checked, onChange }) {
    return (
        <label
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer select-none transition-all
        ${checked
                    ? "bg-accent-light border-accent/30 text-accent"
                    : "bg-base border-line text-ink/50 hover:border-ink/20"
                }`}
        >
            <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => onChange(id)}
            />
            <span
                className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-colors
          ${checked ? "bg-accent border-accent" : "border-ink/30"}`}
            >
                {checked && (
                    <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 8 8" fill="none">
                        <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                )}
            </span>
            {label}
        </label>
    );
}

// ─── Stat chip ────────────────────────────────────────────────────────────────
function StatChip({ label, value }) {
    return (
        <div className="flex flex-col items-center px-4 py-2 bg-base rounded-lg border border-line min-w-[72px]">
            <span className="text-lg font-bold text-ink font-display">{value.toLocaleString()}</span>
            <span className="text-xs text-ink/40 mt-0.5">{label}</span>
        </div>
    );
}

// ─── Main engine ──────────────────────────────────────────────────────────────
export default function HtmlTextExtractorTool() {
    const defaultOpts = Object.fromEntries(PRESERVE_OPTIONS.map((o) => [o.id, o.default]));
    const [html, setHtml] = useState(SAMPLE_HTML);
    const [opts, setOpts] = useState(defaultOpts);

    const { download } = useDownload();

    const toggleOpt = useCallback((id) => {
        setOpts((prev) => ({ ...prev, [id]: !prev[id] }));
    }, []);

    const extracted = useMemo(() => extractText(html, opts), [html, opts]);
    const stats = useMemo(() => getStats(html, extracted), [html, extracted]);

    const handleReset = () => {
        setHtml(SAMPLE_HTML);
        setOpts(defaultOpts);
    };

    const handleDownload = () => {
        download(extracted, "extracted-text.txt", "text/plain");
    };

    const hasOutput = extracted.trim().length > 0;

    return (
        <div className="space-y-6">

            {/* ── Header ── */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-ink font-display">HTML Text Extractor</h2>
                    <p className="text-sm text-ink/50 mt-0.5">
                        Paste any HTML — get back clean, readable plain text.
                    </p>
                </div>
                <ResetButton onClick={handleReset} />
            </div>

            {/* ── Options ── */}
            <div className="bg-surface border border-line rounded-xl p-4 space-y-3">
                <span className="text-sm font-medium text-ink">Extraction options</span>
                <div className="flex flex-wrap gap-2">
                    {PRESERVE_OPTIONS.map((o) => (
                        <OptionToggle
                            key={o.id}
                            id={o.id}
                            label={o.label}
                            checked={opts[o.id]}
                            onChange={toggleOpt}
                        />
                    ))}
                </div>
            </div>

            {/* ── Editor + Output ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Input */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-ink">HTML input</label>
                        {html.trim() && (
                            <span className="text-xs text-ink/40">
                                {html.length.toLocaleString()} chars
                            </span>
                        )}
                    </div>
                    <textarea
                        value={html}
                        onChange={(e) => setHtml(e.target.value)}
                        spellCheck={false}
                        placeholder="Paste your HTML here…"
                        className="w-full h-[420px] p-4 font-mono text-xs bg-base border border-line rounded-xl resize-none
              focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent
              text-ink placeholder:text-ink/30 leading-relaxed"
                    />
                </div>

                {/* Output */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-ink">Extracted text</label>
                        {hasOutput && (
                            <span className="text-xs text-ink/40">
                                {stats.wordCount.toLocaleString()} words
                            </span>
                        )}
                    </div>
                    <textarea
                        value={extracted}
                        readOnly
                        spellCheck={false}
                        placeholder="Plain text will appear here…"
                        className="w-full h-[420px] p-4 text-sm bg-base border border-line rounded-xl resize-none
              text-ink/80 placeholder:text-ink/30 leading-relaxed focus:outline-none font-body"
                    />
                </div>
            </div>

            {/* ── Stats ── */}
            {hasOutput && (
                <ResultPanel>
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-ink">Extraction summary</p>
                        <div className="flex flex-wrap gap-3">
                            <StatChip label="Words" value={stats.wordCount} />
                            <StatChip label="Characters" value={stats.charCount} />
                            <StatChip label="Lines" value={stats.lineCount} />
                            <StatChip label="Tags removed" value={stats.tagCount} />
                        </div>
                    </div>
                </ResultPanel>
            )}

            {/* ── Actions ── */}
            <div className="flex items-center gap-3 flex-wrap">
                <CopyButton text={extracted} disabled={!hasOutput} />
                <DownloadButton onClick={handleDownload} disabled={!hasOutput} label="Download .txt" />
            </div>
        </div>
    );
}