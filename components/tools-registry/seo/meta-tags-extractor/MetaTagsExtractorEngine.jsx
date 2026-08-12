"use client";

import { useState, useCallback } from "react";
import CopyButton from "@/components/tool/CopyButton";
import DownloadButton from "@/components/tool/DownloadButton";
import ResetButton from "@/components/tool/ResetButton";
import ResultPanel from "@/components/tool/ResultPanel";
import { useDownload } from "@/hooks/useDownload";

// ─── Parser ──────────────────────────────────────────────────────────────────

function parseMetaTags(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const result = {
        seo: [],
        openGraph: [],
        twitterCard: [],
        other: [],
    };

    // ─────────────────────────────────────────────
    // TITLE
    // ─────────────────────────────────────────────

    const titleEl = doc.querySelector("title");

    if (titleEl) {
        result.seo
    }

    // ─────────────────────────────────────────────
    // CANONICAL
    // ─────────────────────────────────────────────

    const canonical = doc.querySelector(
        'link[rel="canonical"]'
    );

    if (canonical) {
        result.seo.push({
            tag: "link[canonical]",
            name: "canonical",
            value: canonical.getAttribute("href") || "",
        });
    }

    // ─────────────────────────────────────────────
    // META TAGS
    // ─────────────────────────────────────────────

    doc.querySelectorAll("meta").forEach((meta) => {
        const name =
            meta.getAttribute("name") || "";

        const property =
            meta.getAttribute("property") || "";

        const httpEquiv =
            meta.getAttribute("http-equiv") || "";

        const content =
            meta.getAttribute("content") || "";

        const charset =
            meta.getAttribute("charset") || "";

        // charset
        if (charset) {
            result.other.push({
                tag: "meta",
                name: "charset",
                value: charset,
            });

            return;
        }

        const key =
            name ||
            property ||
            httpEquiv;

        if (!key) return;

        const entry = {
            tag: "meta",
            name: key,
            value: content,
        };

        // Open Graph
        if (
            property.toLowerCase().startsWith("og:")
        ) {
            result.openGraph.push(entry);
        }

        // Twitter
        else if (
            name.toLowerCase().startsWith("twitter:")
        ) {
            result.twitterCard.push(entry);
        }

        // SEO
        else if (
            [
                "description",
                "keywords",
                "robots",
                "author",
                "viewport",
                "theme-color",
                "generator",
                "googlebot",
                "bingbot",
            ].includes(name.toLowerCase()) ||
            httpEquiv
        ) {
            result.seo.push(entry);
        }

        // Other
        else {
            result.other.push(entry);
        }
    });

    // ─────────────────────────────────────────────
    // OTHER IMPORTANT LINK TAGS
    // ─────────────────────────────────────────────

    doc.querySelectorAll("link").forEach((link) => {
        const rel =
            link.getAttribute("rel") || "";

        const href =
            link.getAttribute("href") || "";

        if (!rel || !href) return;

        const relLower = rel.toLowerCase();

        if (
            relLower === "canonical" ||
            relLower.includes("stylesheet") ||
            relLower.includes("icon") ||
            relLower.includes("alternate")
        ) {
            // canonical already handled above
            if (relLower === "canonical") return;

            result.other.push({
                tag: "link",
                name: rel,
                value: href,
            });
        }
    });

    return result;
}

function getMissingCritical(tags) {
    const warnings = [];
    const seoNames = tags.seo.map((t) => t.name);
    const ogNames = tags.openGraph.map((t) => t.name);

    if (!seoNames.includes("title")) warnings.push("Missing <title> tag");
    if (!seoNames.includes("description")) warnings.push("Missing meta description");
    if (!ogNames.includes("og:title")) warnings.push("Missing og:title");
    if (!ogNames.includes("og:description")) warnings.push("Missing og:description");
    if (!ogNames.includes("og:image")) warnings.push("Missing og:image");
    return warnings;
}

function getOgValue(tags, key) {
    return tags.openGraph.find((t) => t.name === key)?.value || "";
}
function getSeoValue(tags, key) {
    return tags.seo.find((t) => t.name === key)?.value || "";
}

// ─── URL Fetch ────────────────────────────────────────────────────────────────

async function fetchHtmlFromUrl(url) {
    const res = await fetch("/api/fetch-html", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            url,
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(
            data?.error || `Request failed with status ${res.status}`
        );
    }

    if (!data?.html) {
        throw new Error("Empty HTML response");
    }

    return data.html;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TagRow({ item }) {
    return (
        <div className="flex items-start gap-3 py-2.5 border-b border-line last:border-0">
            <span className="font-mono text-xs text-accent bg-accent-light px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                {item.name}
            </span>
            <span className="text-sm text-ink flex-1 break-all leading-relaxed">
                {item.value || <span className="text-ink/40 italic">empty</span>}
            </span>
            <CopyButton text={item.value} />
        </div>
    );
}

function TagSection({ title, icon, items, emptyMsg }) {
    return (
        <div className="rounded-lg border border-line p-4">
            <div className="flex items-center gap-2 mb-3">
                <span>{icon}</span>
                <span className="font-semibold text-sm text-ink">{title}</span>
                <span className="ml-auto text-xs font-mono bg-base px-1.5 py-0.5 rounded text-ink/50">
                    {items.length} tag{items.length !== 1 ? "s" : ""}
                </span>
            </div>
            {items.length === 0 ? (
                <p className="text-xs text-ink/40 italic">{emptyMsg}</p>
            ) : (
                <div>
                    {items.map((item, i) => (
                        <TagRow key={i} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
}

function SocialPreview({ tags }) {
    const ogTitle = getOgValue(tags, "og:title") || getSeoValue(tags, "title") || "No title found";
    const ogDesc = getOgValue(tags, "og:description") || getSeoValue(tags, "description") || "";
    const ogImage = getOgValue(tags, "og:image") || "";
    const ogUrl = getOgValue(tags, "og:url") || "";
    const siteName = getOgValue(tags, "og:site_name") || "";

    const twTitle = tags.twitterCard.find((t) => t.name === "twitter:title")?.value || ogTitle;
    const twDesc = tags.twitterCard.find((t) => t.name === "twitter:description")?.value || ogDesc;
    const twImage = tags.twitterCard.find((t) => t.name === "twitter:image")?.value || ogImage;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Facebook / LinkedIn */}
            <div>
                <p className="text-xs text-ink/50 mb-2 font-medium uppercase tracking-wide">Facebook / LinkedIn</p>
                <div className="rounded-lg border border-line overflow-hidden bg-[#f0f2f5]">
                    {ogImage ? (
                        <img
                            src={ogImage}
                            alt="og:image preview"
                            className="w-full h-36 object-cover"
                            onError={(e) => { e.target.style.display = "none"; }}
                        />
                    ) : (
                        <div className="w-full h-36 bg-base flex items-center justify-center text-ink/40 text-sm">
                            No og:image
                        </div>
                    )}
                    <div className="p-3">
                        {siteName && <p className="text-[10px] uppercase text-[#606770] mb-0.5">{siteName}</p>}
                        <p className="text-sm font-semibold text-[#1d2129] leading-snug line-clamp-2">{ogTitle}</p>
                        {ogDesc && <p className="text-xs text-[#606770] mt-0.5 line-clamp-2">{ogDesc}</p>}
                        {ogUrl && <p className="text-[10px] text-[#606770] mt-1 truncate">{ogUrl}</p>}
                    </div>
                </div>
            </div>

            {/* Twitter / X */}
            <div>
                <p className="text-xs text-ink/50 mb-2 font-medium uppercase tracking-wide">Twitter / X</p>
                <div className="rounded-lg border border-line overflow-hidden bg-white">
                    {twImage ? (
                        <img
                            src={twImage}
                            alt="twitter:image preview"
                            className="w-full h-36 object-cover"
                            onError={(e) => { e.target.style.display = "none"; }}
                        />
                    ) : (
                        <div className="w-full h-36 bg-base flex items-center justify-center text-ink/40 text-sm">
                            No twitter:image
                        </div>
                    )}
                    <div className="p-3">
                        <p className="text-sm font-semibold text-ink leading-snug line-clamp-2">{twTitle}</p>
                        {twDesc && <p className="text-xs text-ink/50 mt-0.5 line-clamp-2">{twDesc}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Main Engine ──────────────────────────────────────────────────────────────

const TABS = ["url", "html"];

export default function MetaTagsExtractorEngine() {
    const [inputTab, setInputTab] = useState("url");
    const [urlInput, setUrlInput] = useState("");
    const [htmlInput, setHtmlInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [tags, setTags] = useState(null);
    const [resultTab, setResultTab] = useState("seo");

    const { download } = useDownload();

    const handleExtract = useCallback(async () => {
        setError("");
        setTags(null);

        // HTML input
        if (inputTab === "html") {
            const html = htmlInput.trim();

            if (!html) {
                setError("Paste some HTML to extract tags from.");
                return;
            }

            try {
                setTags(parseMetaTags(html));
                setResultTab("seo");
            } catch (err) {
                console.error("HTML parsing error:", err);

                setError(
                    "Unable to parse the provided HTML."
                );
            }

            return;
        }

        // URL input
        const url = urlInput.trim();

        if (!url) {
            setError("Enter a URL to fetch.");
            return;
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(url);
        } catch {
            setError("Please enter a valid URL.");
            return;
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            setError(
                "URL must start with http:// or https://"
            );
            return;
        }

        setLoading(true);

        try {
            const html = await fetchHtmlFromUrl(
                parsedUrl.href
            );

            const parsedTags = parseMetaTags(html);

            setTags(parsedTags);
            setResultTab("seo");
        } catch (err) {
            console.error(
                "URL extraction error:",
                err
            );

            setError(
                err?.message ||
                "Could not fetch the URL."
            );
        } finally {
            setLoading(false);
        }
    }, [inputTab, urlInput, htmlInput]);

    const handleReset = () => {
        setUrlInput("");
        setHtmlInput("");
        setTags(null);
        setError("");
        setLoading(false);
        setResultTab("seo");
    };

    const handleDownload = () => {
        if (!tags) return;
        download(JSON.stringify(tags, null, 2), "meta-tags.json", "application/json");
    };

    const warnings = tags ? getMissingCritical(tags) : [];
    const totalTags = tags
        ? tags.seo.length + tags.openGraph.length + tags.twitterCard.length + tags.other.length
        : 0;

    const resultTabConfig = [
        { id: "seo", label: "SEO", count: tags?.seo.length },
        { id: "openGraph", label: "Open Graph", count: tags?.openGraph.length },
        { id: "twitterCard", label: "Twitter Card", count: tags?.twitterCard.length },
        { id: "other", label: "Other", count: tags?.other.length },
        { id: "preview", label: "Social Preview", count: null },
    ];

    return (
        <div className="space-y-6">
            {/* Input card */}
            <div className="rounded-lg border border-line bg-surface p-5 space-y-4">
                {/* Input type tabs */}
                <div className="flex gap-1 bg-base p-1 rounded-md w-fit">
                    {TABS.map((t) => (
                        <button
                            key={t}
                            onClick={() => setInputTab(t)}
                            className={`px-4 py-1.5 rounded text-sm font-medium transition-all ${inputTab === t
                                ? "bg-surface text-ink shadow-sm"
                                : "text-ink/50 hover:text-ink"
                                }`}
                        >
                            {t === "url" ? "🔗 URL" : "📄 HTML"}
                        </button>
                    ))}
                </div>

                {inputTab === "url" ? (
                    <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleExtract()}
                        placeholder="https://example.com"
                        className="w-full bg-base border border-line rounded-md px-4 py-2.5 text-sm text-ink placeholder:text-ink/40 outline-none focus:border-accent transition-colors font-mono"
                    />
                ) : (
                    <textarea
                        value={htmlInput}
                        onChange={(e) => setHtmlInput(e.target.value)}
                        placeholder="Paste raw HTML here…"
                        rows={7}
                        className="w-full bg-base border border-line rounded-md px-4 py-3 text-sm text-ink placeholder:text-ink/40 outline-none focus:border-accent transition-colors font-mono resize-y"
                    />
                )}

                {error && (
                    <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                        ⚠️ {error}
                    </p>
                )}

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleExtract}
                        disabled={loading}
                        className="px-5 py-2.5 bg-accent hover:bg-accent-dark text-white font-semibold text-sm rounded-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Fetching…" : "Extract Tags"}
                    </button>
                    {tags && (
                        <>
                            <DownloadButton onClick={handleDownload} label="Download JSON" />
                            <ResetButton onClick={handleReset} />
                        </>
                    )}
                </div>
            </div>

            {/* Results */}
            {tags && (
                <div className="space-y-4">
                    {/* Summary bar */}
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-ink/60">
                            Found <span className="font-semibold text-ink">{totalTags}</span> tags
                        </span>
                        {warnings.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {warnings.map((w, i) => (
                                    <span key={i} className="text-xs bg-signal/10 text-signal border border-signal/30 px-2 py-0.5 rounded-full">
                                        ⚠ {w}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <span className="text-xs bg-success/10 text-success border border-success/30 px-2 py-0.5 rounded-full">
                                ✓ All critical tags present
                            </span>
                        )}
                    </div>

                    {/* Result tabs */}
                    <div className="flex gap-1 bg-base p-1 rounded-md overflow-x-auto">
                        {resultTabConfig.map(({ id, label, count }) => (
                            <button
                                key={id}
                                onClick={() => setResultTab(id)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium whitespace-nowrap transition-all ${resultTab === id
                                    ? "bg-surface text-ink shadow-sm"
                                    : "text-ink/50 hover:text-ink"
                                    }`}
                            >
                                {label}
                                {count !== null && (
                                    <span className="text-xs font-mono bg-accent-light text-accent px-1.5 rounded">
                                        {count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab content */}
                    <div>
                        {resultTab === "seo" && (
                            <TagSection title="SEO Tags" icon="🔍" items={tags.seo} emptyMsg="No standard SEO tags found." />
                        )}
                        {resultTab === "openGraph" && (
                            <TagSection
                                title="Open Graph"
                                icon="📢"
                                items={tags.openGraph}
                                emptyMsg="No Open Graph tags found. Add og: meta tags to control how your page looks when shared."
                            />
                        )}
                        {resultTab === "twitterCard" && (
                            <TagSection
                                title="Twitter Card"
                                icon="🐦"
                                items={tags.twitterCard}
                                emptyMsg="No Twitter Card tags found. Add twitter: meta tags for better sharing on X/Twitter."
                            />
                        )}
                        {resultTab === "other" && (
                            <TagSection title="Other Tags" icon="🏷️" items={tags.other} emptyMsg="No other meta tags found." />
                        )}
                        {resultTab === "preview" && (
                            <div className="rounded-lg border border-line p-4">
                                <p className="text-sm font-semibold text-ink mb-4">Social Media Preview</p>
                                <SocialPreview tags={tags} />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!tags && !loading && (
                <ResultPanel>
                    <div className="flex flex-col items-center gap-3 py-10 text-center">
                        <span className="text-4xl">🏷️</span>
                        <p className="text-ink/40 text-sm max-w-xs">
                            Enter a URL or paste HTML above to extract and analyze all meta tags.
                        </p>
                    </div>
                </ResultPanel>
            )}
        </div>
    );
}