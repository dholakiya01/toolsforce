'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import CopyButton from '@/components/tool/CopyButton';

// ── Breakpoint definitions ────────────────────────────────────────────────────
const BREAKPOINTS = [
    {
        id: 'mobile-sm',
        label: 'Mobile S',
        width: 320,
        height: 568,
        icon: 'phone',
        framework: { tailwind: 'default (<sm)', bootstrap: 'xs (<576px)', mui: 'xs (<600px)' },
        color: '#f43f5e',
    },
    {
        id: 'mobile',
        label: 'Mobile',
        width: 375,
        height: 667,
        icon: 'phone',
        framework: { tailwind: 'default (<sm)', bootstrap: 'xs (<576px)', mui: 'xs (<600px)' },
        color: '#f97316',
    },
    {
        id: 'mobile-lg',
        label: 'Mobile L',
        width: 425,
        height: 750,
        icon: 'phone',
        framework: { tailwind: 'sm (≥640px)', bootstrap: 'sm (≥576px)', mui: 'sm (≥600px)' },
        color: '#eab308',
    },
    {
        id: 'tablet',
        label: 'Tablet',
        width: 768,
        height: 1024,
        icon: 'tablet',
        framework: { tailwind: 'md (≥768px)', bootstrap: 'md (≥768px)', mui: 'md (≥900px)' },
        color: '#22c55e',
    },
    {
        id: 'laptop',
        label: 'Laptop',
        width: 1024,
        height: 768,
        icon: 'laptop',
        framework: { tailwind: 'lg (≥1024px)', bootstrap: 'lg (≥992px)', mui: 'lg (≥1200px)' },
        color: '#3448FF',
    },
    {
        id: 'desktop',
        label: 'Desktop',
        width: 1280,
        height: 800,
        icon: 'desktop',
        framework: { tailwind: 'xl (≥1280px)', bootstrap: 'xl (≥1200px)', mui: 'xl (≥1536px)' },
        color: '#8b5cf6',
    },
    {
        id: 'desktop-lg',
        label: 'Desktop L',
        width: 1440,
        height: 900,
        icon: 'desktop',
        framework: { tailwind: '2xl (≥1536px)', bootstrap: 'xxl (≥1400px)', mui: '2xl (≥1536px)' },
        color: '#6366f1',
    },
];

const FRAMEWORKS = [
    { value: 'tailwind', label: 'Tailwind CSS' },
    { value: 'bootstrap', label: 'Bootstrap' },
    { value: 'mui', label: 'MUI / Material' },
];

// ── Device icons (inline SVG) ─────────────────────────────────────────────────
function DeviceIcon({ type, size = 16, color = 'currentColor' }) {
    if (type === 'phone') return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <circle cx="12" cy="18" r="1" fill={color} stroke="none" />
        </svg>
    );
    if (type === 'tablet') return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="2" />
            <circle cx="12" cy="18" r="1" fill={color} stroke="none" />
        </svg>
    );
    if (type === 'laptop') return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="14" rx="2" />
            <path d="M1 19h22" />
        </svg>
    );
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
        </svg>
    );
}

// ── Orientation icon ──────────────────────────────────────────────────────────
function RotateIcon({ size = 14 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 2v6h-6" />
            <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
            <path d="M3 22v-6h6" />
            <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
        </svg>
    );
}

// ── Breakpoint pill ───────────────────────────────────────────────────────────
function BreakpointPill({ bp, active, onClick }) {
    return (
        <button
            type="button"
            onClick={() => onClick(bp.id)}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-all ${active
                ? 'border-transparent text-white shadow-sm'
                : 'border-line bg-surface text-ink/60 hover:border-line hover:text-ink'
                }`}
            style={active ? { backgroundColor: bp.color, borderColor: bp.color } : {}}
        >
            <DeviceIcon type={bp.icon} size={12} color={active ? '#fff' : bp.color} />
            {bp.label}
            <span className={`font-mono ${active ? 'text-white/70' : 'text-ink/30'}`}>
                {bp.width}
            </span>
        </button>
    );
}

// ── Ruler ticks ───────────────────────────────────────────────────────────────
function Ruler({ width }) {
    const ticks = [];
    const step = width <= 425 ? 50 : width <= 768 ? 100 : 200;
    for (let i = 0; i <= width; i += step) {
        ticks.push(i);
    }
    return (
        <div className="relative h-5 w-full border-b border-line bg-base select-none overflow-hidden">
            {ticks.map(t => (
                <div
                    key={t}
                    className="absolute top-0 flex flex-col items-center"
                    style={{ left: `${(t / width) * 100}%` }}
                >
                    <div className="h-2 w-px bg-line" />
                    {t > 0 && t < width && (
                        <span className="text-[8px] font-mono text-ink/30 -translate-x-1/2">{t}</span>
                    )}
                </div>
            ))}
            <div className="absolute right-0 top-0 flex flex-col items-end">
                <div className="h-2 w-px bg-line" />
                <span className="text-[8px] font-mono text-ink/30">{width}</span>
            </div>
        </div>
    );
}

// ── Main tool ─────────────────────────────────────────────────────────────────
const DEFAULT_URL = 'https://example.com';

export default function ResponsiveBreakpointPreviewTool() {
    const [url, setUrl] = useState(DEFAULT_URL);
    const [liveUrl, setLiveUrl] = useState('');
    const [activeBp, setActiveBp] = useState('mobile');
    const [rotated, setRotated] = useState(false);
    const [framework, setFramework] = useState('tailwind');
    const [zoom, setZoom] = useState(0.6);
    const [customW, setCustomW] = useState('');
    const [customH, setCustomH] = useState('');
    const [useCustom, setUseCustom] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showAllPanels, setShowAllPanels] = useState(false);

    const iframeRef = useRef(null);
    const inputRef = useRef(null);

    // current breakpoint data
    const bp = BREAKPOINTS.find(b => b.id === activeBp) || BREAKPOINTS[1];
    const w = useCustom && customW ? Number(customW) : (rotated ? bp.height : bp.width);
    const h = useCustom && customH ? Number(customH) : (rotated ? bp.width : bp.height);

    // ── Load URL ─────────────────────────────────────────────────────────────
    const handleLoad = useCallback(() => {
        const trimmed = url.trim();
        if (!trimmed) return;
        setError('');

        let parsed = trimmed;
        if (!/^https?:\/\//i.test(parsed)) parsed = 'https://' + parsed;

        setLoading(true);
        setLiveUrl(parsed);
    }, [url]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleLoad();
    };

    const handleIframeLoad = () => setLoading(false);
    const handleIframeError = () => { setLoading(false); setError('Could not load this URL — the site may block embedding.'); };

    // ── All-panels mode: render every breakpoint side by side ────────────────
    const allPanelScale = 0.28;

    // ── Zoom levels ───────────────────────────────────────────────────────────
    const ZOOMS = [0.25, 0.33, 0.5, 0.6, 0.75, 1];

    const inputCls = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent';
    const labelCls = 'text-[10px] font-mono uppercase tracking-wider text-ink/40';

    return (
        <div>
            {/* ── URL bar ── */}
            <div className="mb-4 flex gap-2">
                <div className="relative flex-1">
                    <input
                        ref={inputRef}
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter URL — e.g. https://example.com"
                        className="w-full rounded-md border border-line bg-surface py-2 pl-3 pr-24 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent font-mono"
                    />
                    {liveUrl && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-success">
                            ● live
                        </span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={handleLoad}
                    disabled={!url.trim()}
                    className="rounded-md bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-dark transition-colors disabled:opacity-40"
                >
                    Preview
                </button>
                <button
                    type="button"
                    onClick={() => { setLiveUrl(''); setUrl(DEFAULT_URL); setError(''); }}
                    className="rounded-md border border-line px-3 py-2 text-sm text-ink/50 hover:text-ink transition-colors"
                >
                    Clear
                </button>
            </div>

            {error && (
                <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                    ⚠ {error}
                </div>
            )}

            {/* ── Controls row ── */}
            <div className="mb-4 flex flex-wrap items-end gap-x-5 gap-y-3">

                {/* Breakpoint pills */}
                <div className="flex flex-col gap-1.5">
                    <span className={labelCls}>Breakpoint</span>
                    <div className="flex flex-wrap gap-1.5">
                        {BREAKPOINTS.map(b => (
                            <BreakpointPill
                                key={b.id}
                                bp={b}
                                active={!useCustom && activeBp === b.id}
                                onClick={id => { setActiveBp(id); setUseCustom(false); }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="mb-4 flex flex-wrap items-end gap-x-5 gap-y-3">
                {/* Framework */}
                <div className="flex flex-col gap-1">
                    <span className={labelCls}>Framework</span>
                    <select value={framework} onChange={e => setFramework(e.target.value)} className={inputCls}>
                        {FRAMEWORKS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                </div>

                {/* Zoom */}
                <div className="flex flex-col gap-1">
                    <span className={labelCls}>Zoom</span>
                    <select value={zoom} onChange={e => setZoom(Number(e.target.value))} className={inputCls}>
                        {ZOOMS.map(z => <option key={z} value={z}>{Math.round(z * 100)}%</option>)}
                    </select>
                </div>

                {/* Custom size */}
                <div className="flex flex-col gap-1">
                    <span className={labelCls}>Custom size</span>
                    <div className="flex items-center gap-1.5">
                        <input
                            type="number"
                            value={customW}
                            onChange={e => { setCustomW(e.target.value); setUseCustom(true); }}
                            placeholder="W"
                            className={`${inputCls} w-16`}
                        />
                        <span className="text-xs text-ink/30">×</span>
                        <input
                            type="number"
                            value={customH}
                            onChange={e => { setCustomH(e.target.value); setUseCustom(true); }}
                            placeholder="H"
                            className={`${inputCls} w-16`}
                        />
                        {useCustom && (
                            <button
                                type="button"
                                onClick={() => { setUseCustom(false); setCustomW(''); setCustomH(''); }}
                                className="text-xs text-ink/30 hover:text-red-500 transition-colors"
                            >✕</button>
                        )}
                    </div>
                </div>

                {/* Rotate */}
                <div className="flex flex-col gap-1">
                    <span className={labelCls}>Orientation</span>
                    <button
                        type="button"
                        onClick={() => setRotated(r => !r)}
                        className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${rotated ? 'border-accent bg-accent-light text-accent' : 'border-line bg-surface text-ink/60 hover:text-ink'
                            }`}
                    >
                        <RotateIcon size={13} />
                        {rotated ? 'Landscape' : 'Portrait'}
                    </button>
                </div>

                {/* All panels toggle */}
                <div className="flex flex-col gap-1">
                    <span className={labelCls}>View</span>
                    <button
                        type="button"
                        onClick={() => setShowAllPanels(v => !v)}
                        className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${showAllPanels ? 'border-accent bg-accent-light text-accent' : 'border-line bg-surface text-ink/60 hover:text-ink'
                            }`}
                    >
                        {showAllPanels ? 'Single view' : 'Compare all'}
                    </button>
                </div>
            </div>

            {/* ── Info bar ── */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
                {/* Size badge */}
                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink/60">
                    {w} × {h} px
                </span>

                {/* Framework breakpoint label */}
                <span
                    className="rounded-md px-2.5 py-1 font-mono text-xs font-semibold text-white"
                    style={{ backgroundColor: useCustom ? '#64748b' : bp.color }}
                >
                    {useCustom ? 'custom' : bp.framework[framework]}
                </span>

                {/* Device label */}
                {!useCustom && (
                    <span className="flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink/60">
                        <DeviceIcon type={bp.icon} size={11} color={bp.color} />
                        {bp.label}
                    </span>
                )}

                {/* Zoom */}
                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink/40">
                    {Math.round(zoom * 100)}% zoom
                </span>

                {/* Copy size */}
                <CopyButton text={`${w}x${h}`} label="Copy size" />
            </div>

            {/* ── Preview area ── */}
            {showAllPanels ? (
                /* All breakpoints side by side */
                <div className="rounded-lg border border-line bg-base p-4 overflow-auto">
                    <div className="flex gap-6 items-end pb-2" style={{ minWidth: 'max-content' }}>
                        {BREAKPOINTS.map(b => {
                            const bw = b.width;
                            const bh = Math.min(b.height, 600);
                            return (
                                <div key={b.id} className="flex flex-col items-center gap-2 shrink-0">
                                    {/* panel */}
                                    <div
                                        style={{
                                            width: bw * allPanelScale,
                                            height: bh * allPanelScale,
                                            position: 'relative',
                                            overflow: 'hidden',
                                            borderRadius: 6,
                                            border: `2px solid ${b.color}`,
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                        }}
                                        onClick={() => { setActiveBp(b.id); setUseCustom(false); setShowAllPanels(false); }}
                                    >
                                        {liveUrl ? (
                                            <iframe
                                                src={liveUrl}
                                                title={b.label}
                                                style={{
                                                    width: bw,
                                                    height: bh,
                                                    border: 'none',
                                                    transform: `scale(${allPanelScale})`,
                                                    transformOrigin: '0 0',
                                                    pointerEvents: 'none',
                                                }}
                                                sandbox="allow-scripts allow-same-origin allow-forms"
                                            />
                                        ) : (
                                            <div
                                                className="flex h-full w-full items-center justify-center"
                                                style={{ backgroundColor: b.color + '10' }}
                                            >
                                                <DeviceIcon type={b.icon} size={24} color={b.color} />
                                            </div>
                                        )}
                                        {/* width watermark */}
                                        <div
                                            className="absolute bottom-0 left-0 right-0 flex items-center justify-center py-0.5"
                                            style={{ backgroundColor: b.color + 'cc' }}
                                        >
                                            <span className="font-mono text-[9px] font-bold text-white">{b.width}px</span>
                                        </div>
                                    </div>

                                    {/* label */}
                                    <div className="text-center">
                                        <p className="font-mono text-[10px] font-semibold" style={{ color: b.color }}>{b.label}</p>
                                        <p className="font-mono text-[9px] text-ink/30">{b.framework[framework]}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <p className="mt-3 text-[10px] font-mono text-ink/30">Click any panel to inspect at full zoom</p>
                </div>
            ) : (
                /* Single viewport preview */
                <div className="rounded-lg border border-line bg-base p-4 overflow-auto">
                    <div
                        style={{
                            width: w * zoom,
                            height: h * zoom + 20 + 28, // ruler + frame header
                            minWidth: 240,
                            margin: '0 auto',
                        }}
                    >
                        {/* Device frame header */}
                        <div
                            className="flex items-center justify-between rounded-t-lg px-3 py-2"
                            style={{ backgroundColor: useCustom ? '#64748b' : bp.color, width: w * zoom }}
                        >
                            <div className="flex items-center gap-2">
                                <DeviceIcon type={useCustom ? 'desktop' : bp.icon} size={13} color="#fff" />
                                <span className="font-mono text-[11px] font-semibold text-white">
                                    {useCustom ? `Custom ${w}×${h}` : bp.label}
                                </span>
                            </div>
                            <span className="font-mono text-[10px] text-white/70">
                                {useCustom ? 'custom' : bp.framework[framework]}
                            </span>
                        </div>

                        {/* Ruler */}
                        <div style={{ width: w * zoom, transform: `scaleX(1)` }}>
                            <div style={{ width: w, transform: `scale(${zoom})`, transformOrigin: '0 0', height: 20 }}>
                                <Ruler width={w} />
                            </div>
                        </div>

                        {/* iframe wrapper */}
                        <div
                            style={{
                                width: w * zoom,
                                height: h * zoom,
                                overflow: 'hidden',
                                position: 'relative',
                                border: `1px solid ${useCustom ? '#e2e8f0' : bp.color}33`,
                                borderTop: 'none',
                                backgroundColor: '#fff',
                                borderBottomLeftRadius: 8,
                                borderBottomRightRadius: 8,
                            }}
                        >
                            {liveUrl ? (
                                <>
                                    {loading && (
                                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80">
                                            <div
                                                className="h-6 w-6 rounded-full border-2 border-t-transparent animate-spin"
                                                style={{ borderColor: `${bp.color} transparent transparent` }}
                                            />
                                        </div>
                                    )}
                                    <iframe
                                        ref={iframeRef}
                                        src={liveUrl}
                                        title="Responsive preview"
                                        onLoad={handleIframeLoad}
                                        onError={handleIframeError}
                                        style={{
                                            width: w,
                                            height: h,
                                            border: 'none',
                                            display: 'block',
                                            transform: `scale(${zoom})`,
                                            transformOrigin: '0 0',
                                            pointerEvents: 'auto',
                                        }}
                                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                                        allow="clipboard-read; clipboard-write"
                                    />
                                </>
                            ) : (
                                /* Empty state */
                                <div className="flex h-full flex-col items-center justify-center gap-4 bg-base">
                                    <div
                                        className="rounded-full p-5"
                                        style={{ backgroundColor: (useCustom ? '#64748b' : bp.color) + '15' }}
                                    >
                                        <DeviceIcon
                                            type={useCustom ? 'desktop' : bp.icon}
                                            size={40}
                                            color={useCustom ? '#64748b' : bp.color}
                                        />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-medium text-ink font-body">Enter a URL to preview</p>
                                        <p className="mt-1 text-xs text-ink/40 font-mono">
                                            {w} × {h} px — {useCustom ? 'custom' : bp.framework[framework]}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => { inputRef.current?.focus(); }}
                                        className="rounded-md border border-line px-4 py-1.5 text-xs text-ink/50 hover:text-ink transition-colors"
                                    >
                                        Paste URL above ↑
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Framework breakpoint reference table ── */}
            <div className="mt-6 rounded-lg border border-line bg-surface p-4">
                <p className="mb-3 font-mono text-xs uppercase tracking-wider text-ink/40">
                    {FRAMEWORKS.find(f => f.value === framework)?.label} Breakpoint Reference
                </p>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-line">
                                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-ink/30">Device</th>
                                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-ink/30">Width</th>
                                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-ink/30">Breakpoint</th>
                                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-ink/30">Active</th>
                            </tr>
                        </thead>
                        <tbody>
                            {BREAKPOINTS.map(b => {
                                const isActive = !useCustom && activeBp === b.id;
                                return (
                                    <tr
                                        key={b.id}
                                        className={`border-b border-line/50 cursor-pointer transition-colors ${isActive ? 'bg-accent-light' : 'hover:bg-base'}`}
                                        onClick={() => { setActiveBp(b.id); setUseCustom(false); setShowAllPanels(false); }}
                                    >
                                        <td className="py-2 pr-4">
                                            <div className="flex items-center gap-2">
                                                <DeviceIcon type={b.icon} size={13} color={b.color} />
                                                <span className="font-medium text-ink">{b.label}</span>
                                            </div>
                                        </td>
                                        <td className="py-2 pr-4 font-mono text-ink/60">{b.width}px</td>
                                        <td className="py-2 pr-4">
                                            <span
                                                className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold text-white"
                                                style={{ backgroundColor: b.color }}
                                            >
                                                {b.framework[framework]}
                                            </span>
                                        </td>
                                        <td className="py-2">
                                            {isActive && (
                                                <span className="rounded bg-accent-light font-mono text-[10px] font-semibold text-accent px-2 py-0.5">
                                                    ● current
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}