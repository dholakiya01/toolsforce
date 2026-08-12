'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import ResetButton from '@/components/tool/ResetButton';

// ─── Device configs ────────────────────────────────────────────────────────
const DEVICES = [
    {
        id: 'iphone-15',
        label: 'iPhone 15',
        group: 'Mobile',
        screen: { w: 390, h: 844 },
        // Frame padding around screen (top, right, bottom, left)
        frame: { top: 52, right: 18, bottom: 52, left: 18 },
        radius: 48,
        notch: 'dynamic-island',
        color: '#1a1a1a',
        accent: '#3a3a3a',
    },
    {
        id: 'iphone-se',
        label: 'iPhone SE',
        group: 'Mobile',
        screen: { w: 375, h: 667 },
        frame: { top: 80, right: 16, bottom: 80, left: 16 },
        radius: 38,
        notch: 'none',
        color: '#1a1a1a',
        accent: '#3a3a3a',
    },
    {
        id: 'android',
        label: 'Android',
        group: 'Mobile',
        screen: { w: 360, h: 780 },
        frame: { top: 36, right: 14, bottom: 36, left: 14 },
        radius: 36,
        notch: 'punch',
        color: '#1c1c1e',
        accent: '#2c2c2e',
    },
    {
        id: 'ipad-pro',
        label: 'iPad Pro',
        group: 'Tablet',
        screen: { w: 820, h: 1180 },
        frame: { top: 48, right: 30, bottom: 48, left: 30 },
        radius: 24,
        notch: 'none',
        color: '#1a1a1a',
        accent: '#3a3a3a',
    },
    {
        id: 'ipad-mini',
        label: 'iPad Mini',
        group: 'Tablet',
        screen: { w: 744, h: 1133 },
        frame: { top: 44, right: 26, bottom: 44, left: 26 },
        radius: 20,
        notch: 'none',
        color: '#2a2a2a',
        accent: '#404040',
    },
    {
        id: 'macbook',
        label: 'MacBook Pro',
        group: 'Laptop',
        screen: { w: 1440, h: 900 },
        frame: { top: 30, right: 40, bottom: 56, left: 40 },
        radius: 12,
        notch: 'notch',
        color: '#2a2a2a',
        accent: '#444',
    },
    {
        id: 'desktop',
        label: 'Desktop',
        group: 'Desktop',
        screen: { w: 1440, h: 900 },
        frame: { top: 28, right: 16, bottom: 80, left: 16 },
        radius: 8,
        notch: 'none',
        color: '#1c1c1e',
        accent: '#3a3a3a',
    },
    {
        id: 'browser',
        label: 'Browser',
        group: 'Desktop',
        screen: { w: 1280, h: 800 },
        frame: { top: 52, right: 0, bottom: 0, left: 0 },
        radius: 12,
        notch: 'browser',
        color: '#f0f0f0',
        accent: '#e0e0e0',
    },
];

// ─── Background presets ────────────────────────────────────────────────────
const BG_PRESETS = [
    { label: 'Indigo → Violet', value: 'linear-gradient(135deg,#3448FF 0%,#8B5CF6 100%)' },
    { label: 'Rose → Orange', value: 'linear-gradient(135deg,#f43f5e 0%,#fb923c 100%)' },
    { label: 'Teal → Blue', value: 'linear-gradient(135deg,#14b8a6 0%,#3b82f6 100%)' },
    { label: 'Slate', value: 'linear-gradient(135deg,#1e293b 0%,#334155 100%)' },
    { label: 'Neutral Light', value: 'linear-gradient(135deg,#f1f5f9 0%,#e2e8f0 100%)' },
    { label: 'Sunset', value: 'linear-gradient(135deg,#f59e0b 0%,#ef4444 100%)' },
    { label: 'Forest', value: 'linear-gradient(135deg,#065f46 0%,#1e3a5f 100%)' },
    { label: 'Pure Black', value: '#000000' },
    { label: 'Pure White', value: '#ffffff' },
];

// ─── Shared classes ────────────────────────────────────────────────────────
const inputCls = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelCls = 'text-[10px] font-mono uppercase tracking-wider text-ink/40';

// ─── Device SVG frame renderer ─────────────────────────────────────────────
function DeviceFrame({ device, screenshot, scale, shadow, showReflection }) {
    const d = device;
    const sw = d.screen.w;
    const sh = d.screen.h;
    const fw = sw + d.frame.left + d.frame.right;
    const fh = sh + d.frame.top + d.frame.bottom;
    const r = d.radius;

    // total scaled size
    const W = fw * scale;
    const H = fh * scale;

    const isMobile = d.group === 'Mobile';
    const isTablet = d.group === 'Tablet';
    const isLaptop = d.group === 'Laptop';
    const isDesktop = d.group === 'Desktop';
    const isBrowser = d.notch === 'browser';

    return (
        <div
            style={{
                width: W,
                height: H + (isLaptop ? 24 * scale : isDesktop ? 48 * scale : 0),
                position: 'relative',
                flexShrink: 0,
            }}
        >
            {/* ── Drop shadow ── */}
            {shadow && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: r * scale,
                    boxShadow: '0 40px 80px rgba(0,0,0,0.45), 0 8px 24px rgba(0,0,0,0.25)',
                    pointerEvents: 'none',
                    zIndex: 0,
                }} />
            )}

            {/* ── Outer frame ── */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0,
                width: W,
                height: H,
                borderRadius: r * scale,
                backgroundColor: d.color,
                border: `${1.5 * scale}px solid ${d.accent}`,
                zIndex: 1,
                overflow: 'hidden',
            }}>

                {/* ── Screen area ── */}
                <div style={{
                    position: 'absolute',
                    top: d.frame.top * scale,
                    left: d.frame.left * scale,
                    width: sw * scale,
                    height: sh * scale,
                    overflow: 'hidden',
                    borderRadius: isMobile || isTablet ? (r - 4) * scale : 4 * scale,
                    backgroundColor: '#fff',
                }}>
                    {screenshot ? (
                        <img
                            src={screenshot}
                            alt="screenshot"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                        />
                    ) : (
                        <div style={{
                            width: '100%', height: '100%',
                            background: 'linear-gradient(160deg,#f8fafc 0%,#e2e8f0 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <span style={{ fontFamily: 'monospace', fontSize: 11 * scale, color: '#94a3b8' }}>
                                Upload screenshot
                            </span>
                        </div>
                    )}

                    {/* Reflection overlay */}
                    {showReflection && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            background: 'linear-gradient(135deg,rgba(255,255,255,0.18) 0%,transparent 60%)',
                            pointerEvents: 'none',
                        }} />
                    )}
                </div>

                {/* ── Dynamic Island (iPhone 15) ── */}
                {d.notch === 'dynamic-island' && (
                    <div style={{
                        position: 'absolute',
                        top: (d.frame.top * scale - 22 * scale) / 2 + 10 * scale,
                        left: '50%', transform: 'translateX(-50%)',
                        width: 110 * scale, height: 32 * scale,
                        borderRadius: 20 * scale,
                        backgroundColor: '#000',
                        zIndex: 10,
                    }} />
                )}

                {/* ── Punch hole (Android) ── */}
                {d.notch === 'punch' && (
                    <div style={{
                        position: 'absolute',
                        top: (d.frame.top - 12) * scale,
                        left: '50%', transform: 'translateX(-50%)',
                        width: 12 * scale, height: 12 * scale,
                        borderRadius: '50%',
                        backgroundColor: '#000',
                        zIndex: 10,
                    }} />
                )}

                {/* ── MacBook notch ── */}
                {d.notch === 'notch' && (
                    <div style={{
                        position: 'absolute',
                        top: 0, left: '50%', transform: 'translateX(-50%)',
                        width: 160 * scale, height: 24 * scale,
                        borderBottomLeftRadius: 10 * scale,
                        borderBottomRightRadius: 10 * scale,
                        backgroundColor: d.color,
                        zIndex: 10,
                    }} />
                )}

                {/* ── Browser chrome ── */}
                {isBrowser && (
                    <div style={{
                        position: 'absolute',
                        top: 0, left: 0, right: 0,
                        height: d.frame.top * scale,
                        backgroundColor: '#f0f0f0',
                        borderBottom: '1px solid #ddd',
                        display: 'flex', alignItems: 'center',
                        paddingLeft: 12 * scale,
                        gap: 5 * scale,
                        zIndex: 10,
                    }}>
                        {/* Traffic lights */}
                        {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
                            <div key={i} style={{ width: 10 * scale, height: 10 * scale, borderRadius: '50%', backgroundColor: c }} />
                        ))}
                        {/* Address bar */}
                        <div style={{
                            flex: 1, marginLeft: 8 * scale, marginRight: 12 * scale,
                            height: 20 * scale,
                            borderRadius: 10 * scale,
                            backgroundColor: '#fff',
                            border: '1px solid #ddd',
                            display: 'flex', alignItems: 'center',
                            paddingLeft: 8 * scale,
                        }}>
                            <span style={{ fontFamily: 'monospace', fontSize: 9 * scale, color: '#666' }}>
                                yourwebsite.com
                            </span>
                        </div>
                    </div>
                )}

                {/* ── Home bar (iPhone/iPad) ── */}
                {(isMobile || isTablet) && d.notch !== 'none' && (
                    <div style={{
                        position: 'absolute',
                        bottom: 8 * scale, left: '50%', transform: 'translateX(-50%)',
                        width: 100 * scale, height: 4 * scale,
                        borderRadius: 3 * scale,
                        backgroundColor: '#ffffff50',
                        zIndex: 10,
                    }} />
                )}

                {/* ── Side buttons (mobile) ── */}
                {isMobile && (
                    <>
                        {/* Power */}
                        <div style={{
                            position: 'absolute', right: -(3 * scale),
                            top: 100 * scale, width: 3 * scale, height: 60 * scale,
                            borderRadius: '0 2px 2px 0', backgroundColor: d.accent,
                        }} />
                        {/* Volume */}
                        {[60, 110, 150].map((t, i) => (
                            <div key={i} style={{
                                position: 'absolute', left: -(3 * scale),
                                top: t * scale, width: 3 * scale, height: i === 0 ? 36 * scale : 44 * scale,
                                borderRadius: '2px 0 0 2px', backgroundColor: d.accent,
                            }} />
                        ))}
                    </>
                )}
            </div>

            {/* ── MacBook base ── */}
            {isLaptop && (
                <>
                    <div style={{
                        position: 'absolute',
                        top: H - 2,
                        left: -20 * scale, right: -20 * scale,
                        height: 14 * scale,
                        backgroundColor: '#3a3a3a',
                        borderRadius: `0 0 ${4 * scale}px ${4 * scale}px`,
                        zIndex: 2,
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: H + 12 * scale,
                        left: -60 * scale, right: -60 * scale,
                        height: 8 * scale,
                        backgroundColor: '#2a2a2a',
                        borderRadius: 4 * scale,
                        zIndex: 2,
                    }} />
                </>
            )}

            {/* ── Desktop stand + base ── */}
            {isDesktop && !isBrowser && (
                <>
                    <div style={{
                        position: 'absolute', top: H,
                        left: '50%', transform: 'translateX(-50%)',
                        width: 8 * scale, height: 40 * scale,
                        backgroundColor: '#2a2a2a', zIndex: 2,
                    }} />
                    <div style={{
                        position: 'absolute', top: H + 40 * scale,
                        left: '50%', transform: 'translateX(-50%)',
                        width: 100 * scale, height: 8 * scale,
                        borderRadius: 4 * scale,
                        backgroundColor: '#222', zIndex: 2,
                    }} />
                </>
            )}
        </div>
    );
}

// ─── Main tool ─────────────────────────────────────────────────────────────
export default function ResponsivemockupgeneratorTool() {
    const [selectedId, setSelectedId] = useState('iphone-15');
    const [screenshot, setScreenshot] = useState(null);
    const [bg, setBg] = useState(BG_PRESETS[0].value);
    const [customBg, setCustomBg] = useState('');
    const [shadow, setShadow] = useState(true);
    const [reflection, setReflection] = useState(true);
    const [zoom, setZoom] = useState(0.35);
    const [padding, setPadding] = useState(48);
    const [exporting, setExporting] = useState(false);
    const [multiMode, setMultiMode] = useState(false);
    const [multiIds, setMultiIds] = useState(['iphone-15', 'ipad-pro', 'browser']);
    const [bgType, setBgType] = useState('preset'); // 'preset' | 'custom'

    const exportRef = useRef(null);
    const fileRef = useRef(null);

    const device = DEVICES.find(d => d.id === selectedId) || DEVICES[0];
    const activeBg = bgType === 'custom' && customBg ? customBg : bg;

    // ── Screenshot upload ────────────────────────────────────────────────
    const handleFileChange = useCallback((e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => setScreenshot(ev.target.result);
        reader.readAsDataURL(file);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (ev) => setScreenshot(ev.target.result);
        reader.readAsDataURL(file);
    }, []);

    // ── Export ────────────────────────────────────────────────────────────
    const handleExport = useCallback(async () => {
        if (!exportRef.current) return;
        setExporting(true);
        try {
            const { toPng } = await import('html-to-image');
            const dataUrl = await toPng(exportRef.current, {
                pixelRatio: 2,
                cacheBust: true,
                style: { overflow: 'visible' },
            });
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = `mockup-${selectedId}.png`;
            a.click();
        } catch (err) {
            console.error('Export error:', err);
        } finally {
            setExporting(false);
        }
    }, [selectedId]);

    // ── Multi-select toggle ───────────────────────────────────────────────
    const toggleMultiId = (id) => {
        setMultiIds(prev =>
            prev.includes(id)
                ? prev.length > 1 ? prev.filter(x => x !== id) : prev
                : [...prev, id]
        );
    };

    // ── Zoom for multi layout ─────────────────────────────────────────────
    const MULTI_SCALES = {
        'iphone-15': 0.22, 'iphone-se': 0.22, 'android': 0.22,
        'ipad-pro': 0.16, 'ipad-mini': 0.16,
        'macbook': 0.12, 'desktop': 0.12, 'browser': 0.14,
    };

    const groups = ['Mobile', 'Tablet', 'Laptop', 'Desktop'];

    return (
        <div>
            {/* ── Two-col layout ── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">

                {/* ── LEFT sidebar: controls ── */}
                <div className="flex flex-col gap-5">

                    {/* Mode toggle */}
                    <div>
                        <p className={`${labelCls} mb-2`}>Mode</p>
                        <div className="flex rounded-md border border-line overflow-hidden">
                            {[['single', 'Single Device'], ['multi', 'Multi Device']].map(([v, l]) => (
                                <button
                                    key={v}
                                    type="button"
                                    onClick={() => setMultiMode(v === 'multi')}
                                    className={`flex-1 py-2 text-xs font-medium transition-colors ${(v === 'multi') === multiMode
                                        ? 'bg-accent text-white'
                                        : 'bg-surface text-ink/50 hover:text-ink'
                                        }`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Device picker */}
                    <div>
                        <p className={`${labelCls} mb-2`}>{multiMode ? 'Select devices' : 'Device'}</p>
                        <div className="flex flex-col gap-1">
                            {groups.map(group => {
                                const groupDevices = DEVICES.filter(d => d.group === group);
                                return (
                                    <div key={group}>
                                        <p className="mb-1 font-mono text-[9px] uppercase tracking-wider text-ink/25">{group}</p>
                                        <div className="flex flex-col gap-1">
                                            {groupDevices.map(d => {
                                                const isActive = multiMode
                                                    ? multiIds.includes(d.id)
                                                    : selectedId === d.id;
                                                return (
                                                    <button
                                                        key={d.id}
                                                        type="button"
                                                        onClick={() => multiMode ? toggleMultiId(d.id) : setSelectedId(d.id)}
                                                        className={`flex items-center justify-between rounded-md px-3 py-2 text-xs transition-colors text-left ${isActive
                                                            ? 'bg-accent-light border border-accent/30 text-accent font-medium'
                                                            : 'border border-line bg-surface text-ink/60 hover:text-ink hover:border-accent/30'
                                                            }`}
                                                    >
                                                        <span>{d.label}</span>
                                                        <span className="font-mono text-[10px] opacity-50">
                                                            {d.screen.w}×{d.screen.h}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Screenshot upload */}
                    <div>
                        <p className={`${labelCls} mb-2`}>Screenshot</p>
                        <div
                            onDrop={handleDrop}
                            onDragOver={e => e.preventDefault()}
                            onClick={() => fileRef.current?.click()}
                            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-line bg-base py-5 text-center transition-colors hover:border-accent/40 hover:bg-accent-light/30"
                        >
                            {screenshot ? (
                                <>
                                    <img src={screenshot} alt="preview" className="h-16 w-auto rounded object-cover shadow" />
                                    <p className="text-[10px] text-ink/40">Click to replace</p>
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl text-ink/20">↑</div>
                                    <p className="text-xs text-ink/40">Drop image or click to upload</p>
                                    <p className="text-[10px] text-ink/25">PNG, JPG, WebP</p>
                                </>
                            )}
                        </div>
                        <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        {screenshot && (
                            <button
                                type="button"
                                onClick={() => setScreenshot(null)}
                                className="mt-1 text-[10px] text-ink/30 hover:text-red-500 transition-colors"
                            >
                                Remove screenshot
                            </button>
                        )}
                    </div>

                    {/* Background */}
                    <div>
                        <p className={`${labelCls} mb-2`}>Background</p>
                        <div className="mb-2 flex rounded-md border border-line overflow-hidden">
                            {[['preset', 'Preset'], ['custom', 'Custom']].map(([v, l]) => (
                                <button key={v} type="button"
                                    onClick={() => setBgType(v)}
                                    className={`flex-1 py-1.5 text-xs font-medium transition-colors ${bgType === v ? 'bg-accent text-white' : 'bg-surface text-ink/50 hover:text-ink'
                                        }`}
                                >{l}</button>
                            ))}
                        </div>
                        {bgType === 'preset' ? (
                            <div className="grid grid-cols-3 gap-1.5">
                                {BG_PRESETS.map(p => (
                                    <button
                                        key={p.label}
                                        type="button"
                                        title={p.label}
                                        onClick={() => setBg(p.value)}
                                        className={`h-9 rounded-md border-2 transition-all ${bg === p.value ? 'border-accent scale-95' : 'border-transparent hover:border-accent/30'}`}
                                        style={{ background: p.value }}
                                    />
                                ))}
                            </div>
                        ) : (
                            <input
                                type="text"
                                value={customBg}
                                onChange={e => setCustomBg(e.target.value)}
                                placeholder="e.g. #ff0000 or CSS gradient"
                                className={`${inputCls} w-full`}
                            />
                        )}
                    </div>

                    {/* Options */}
                    <div>
                        <p className={`${labelCls} mb-2`}>Options</p>
                        <div className="flex flex-col gap-2">
                            {[
                                [shadow, setShadow, 'Drop shadow'],
                                [reflection, setReflection, 'Screen reflection'],
                            ].map(([val, set, lbl]) => (
                                <label key={lbl} className="flex cursor-pointer items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={val}
                                        onChange={e => set(e.target.checked)}
                                        className="accent-accent"
                                    />
                                    <span className="text-xs text-ink/70">{lbl}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Zoom + Padding — single mode */}
                    {!multiMode && (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1">
                                <p className={labelCls}>Zoom</p>
                                <select value={zoom} onChange={e => setZoom(Number(e.target.value))} className={inputCls}>
                                    {[0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.75, 1].map(z => (
                                        <option key={z} value={z}>{Math.round(z * 100)}%</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <p className={labelCls}>Padding</p>
                                <select value={padding} onChange={e => setPadding(Number(e.target.value))} className={inputCls}>
                                    {[16, 24, 32, 48, 64, 80].map(p => (
                                        <option key={p} value={p}>{p}px</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Export + Reset */}
                    <div className="flex flex-col gap-2">
                        <button
                            type="button"
                            onClick={handleExport}
                            disabled={exporting}
                            className="w-full rounded-md bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-dark transition-colors disabled:opacity-50"
                        >
                            {exporting ? 'Exporting…' : '↓ Export PNG'}
                        </button>
                        <ResetButton onReset={() => { setScreenshot(null); }} label="Clear screenshot" />
                    </div>
                </div>

                {/* ── RIGHT: preview canvas ── */}
                <div className="flex flex-col gap-3 min-w-0">
                    <div className="flex items-center justify-between">
                        <p className={labelCls}>Preview</p>
                        {!multiMode && (
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-ink/30">
                                    {device.screen.w} × {device.screen.h} px
                                </span>
                                <span className="rounded bg-accent-light px-2 py-0.5 font-mono text-[10px] text-accent">
                                    {device.label}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Exported region */}
                    <div className="overflow-auto rounded-xl border border-line">
                        <div
                            ref={exportRef}
                            style={{
                                background: activeBg,
                                padding: multiMode ? 40 : padding,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexWrap: multiMode ? 'wrap' : 'nowrap',
                                gap: multiMode ? 40 : 0,
                                minHeight: 360,
                                minWidth: multiMode ? 600 : 'auto',
                            }}
                        >
                            {multiMode ? (
                                multiIds.map(id => {
                                    const dev = DEVICES.find(d => d.id === id);
                                    if (!dev) return null;
                                    const sc = MULTI_SCALES[id] || 0.2;
                                    return (
                                        <div key={id} className="flex flex-col items-center gap-3">
                                            <DeviceFrame
                                                device={dev}
                                                screenshot={screenshot}
                                                scale={sc}
                                                shadow={shadow}
                                                showReflection={reflection}
                                            />
                                            <span style={{
                                                fontFamily: 'monospace',
                                                fontSize: 11,
                                                color: 'rgba(255,255,255,0.6)',
                                                textAlign: 'center',
                                            }}>
                                                {dev.label}
                                            </span>
                                        </div>
                                    );
                                })
                            ) : (
                                <DeviceFrame
                                    device={device}
                                    screenshot={screenshot}
                                    scale={zoom}
                                    shadow={shadow}
                                    showReflection={reflection}
                                />
                            )}
                        </div>
                    </div>

                    {/* Info row */}
                    <div className="flex flex-wrap gap-2">
                        {!multiMode ? (
                            <>
                                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-ink/50">
                                    {device.group}
                                </span>
                                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-ink/50">
                                    {device.screen.w} × {device.screen.h}
                                </span>
                                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-ink/50">
                                    {Math.round(zoom * 100)}% zoom
                                </span>
                                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-ink/50">
                                    Export @ 2×
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-ink/50">
                                    {multiIds.length} devices
                                </span>
                                <span className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-ink/50">
                                    {multiIds.map(id => DEVICES.find(d => d.id === id)?.label).join(' · ')}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}