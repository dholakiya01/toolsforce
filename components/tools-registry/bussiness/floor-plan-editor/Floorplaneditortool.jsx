'use client';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { saveFloorPlan, listFloorPlans, deleteFloorPlan as deleteFloorPlanFromDb } from '@/utils/floorPlanStore';
import { encodeFloorPlanCode, decodeFloorPlanCode, nextSeatCode } from '@/utils/floorPlanCode';

const CANVAS_W = 900;
const CANVAS_H = 540;

const STATUS_STYLES = {
    vacant: { bg: '#DCFCE7', border: '#1E9E6B', label: 'Vacant' },
    occupied: { bg: '#EEF0FF', border: '#3448FF', label: 'Occupied' },
    reserved: { bg: '#FEF3C7', border: '#F5A623', label: 'Reserved' },
};

const inputClass = 'w-full rounded-md border border-line bg-base p-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

function makeId() {
    return `n-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

// Converts a screen (client) coordinate to the SVG's own user-space
// coordinates — needed so dragging stays accurate regardless of any CSS
// scaling of the SVG (e.g. on smaller screens).
function getSvgPoint(svg, clientX, clientY) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: clientX, y: clientY };
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
}

export default function FloorPlanEditorTool() {
    const [planId, setPlanId] = useState(() => makeId());
    const [planName, setPlanName] = useState('Untitled Floor Plan');
    const [seats, setSeats] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [savedPlans, setSavedPlans] = useState([]);
    const [saveStatus, setSaveStatus] = useState('');
    const [shareCode, setShareCode] = useState('');
    const [importCodeInput, setImportCodeInput] = useState('');
    const [codeError, setCodeError] = useState(null);

    const svgRef = useRef(null);
    const canvasWrapperRef = useRef(null);
    const dragRef = useRef(null);

    const refreshSavedPlans = useCallback(async () => {
        try {
            setSavedPlans(await listFloorPlans());
        } catch {
            setSavedPlans([]);
        }
    }, []);

    useEffect(() => {
        refreshSavedPlans();
    }, [refreshSavedPlans]);

    const selectedSeat = seats.find((s) => s.id === selectedId) || null;

    const addNode = (type) => {
        const code = nextSeatCode(seats, type);
        const w = type === 'room' ? 160 : 74;
        const h = type === 'room' ? 100 : 60;
        const node = {
            id: makeId(),
            code,
            type,
            x: 40 + Math.random() * 60,
            y: 40 + Math.random() * 60,
            w,
            h,
            occupant: '',
            department: '',
            status: 'vacant',
            notes: '',
        };
        setSeats((prev) => [...prev, node]);
        setSelectedId(node.id);
    };

    const updateSeat = (id, patch) => {
        setSeats((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    };

    const deleteSeat = (id) => {
        setSeats((prev) => prev.filter((s) => s.id !== id));
        setSelectedId((prev) => (prev === id ? null : prev));
    };

    // --- Drag ---
    const handlePointerDown = (e, id) => {
        e.stopPropagation();
        setSelectedId(id);
        const node = seats.find((s) => s.id === id);
        const pt = getSvgPoint(svgRef.current, e.clientX, e.clientY);
        dragRef.current = { id, offsetX: pt.x - node.x, offsetY: pt.y - node.y };
    };

    const handlePointerMove = (e) => {
        if (!dragRef.current) return;
        const pt = getSvgPoint(svgRef.current, e.clientX, e.clientY);
        const { id, offsetX, offsetY } = dragRef.current;
        updateSeat(id, {
            x: Math.max(0, Math.min(pt.x - offsetX, CANVAS_W - 40)),
            y: Math.max(0, Math.min(pt.y - offsetY, CANVAS_H - 40)),
        });
    };

    const handlePointerUp = () => {
        dragRef.current = null;
    };

    // --- Search ---
    const searchResults = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return [];
        return seats.filter(
            (s) => s.code.toLowerCase().includes(term) || s.occupant.toLowerCase().includes(term) || s.department.toLowerCase().includes(term)
        );
    }, [seats, searchTerm]);

    // --- Persistence ---
    const handleSave = async () => {
        await saveFloorPlan({ id: planId, name: planName || 'Untitled Floor Plan', seats, updatedAt: Date.now() });
        setSaveStatus('Saved ✓');
        setTimeout(() => setSaveStatus(''), 1500);
        refreshSavedPlans();
    };

    const handleLoad = async (id) => {
        const list = await listFloorPlans();
        const found = list.find((p) => p.id === id);
        if (found) {
            setPlanId(found.id);
            setPlanName(found.name);
            setSeats(found.seats || []);
            setSelectedId(null);
        }
    };

    const handleDeleteSaved = async (id) => {
        await deleteFloorPlanFromDb(id);
        refreshSavedPlans();
    };

    const handleNew = () => {
        setPlanId(makeId());
        setPlanName('Untitled Floor Plan');
        setSeats([]);
        setSelectedId(null);
        setShareCode('');
    };

    // --- Share code ---
    const handleGenerateCode = () => {
        setShareCode(encodeFloorPlanCode({ name: planName, seats }));
    };

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(shareCode);
        } catch {
            // Clipboard permission denied — the code is still visible to copy manually.
        }
    };

    const handleLoadFromCode = () => {
        try {
            const data = decodeFloorPlanCode(importCodeInput);
            let a = setPlanId(makeId());
            setPlanName(data.name || 'Imported Floor Plan');
            setSeats(data.seats || []);
            setImportCodeInput('');
            setCodeError(null);
            setSelectedId(null);
        } catch {
            setCodeError("That code doesn't look valid — check that it was copied in full.");
        }
    };

    // --- Export PNG ---
    const handleExportPng = async () => {
        if (!canvasWrapperRef.current) return;
        const htmlToImage = await import('html-to-image');
        const dataUrl = await htmlToImage.toPng(canvasWrapperRef.current, { backgroundColor: '#FFFFFF', pixelRatio: 2 });
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${planName || 'floor-plan'}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
    };

    return (
        <div>
            {/* Plan-level toolbar */}
            <div className="flex flex-wrap items-center gap-2">
                <input value={planName} onChange={(e) => setPlanName(e.target.value)} className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent" />
                <button type="button" onClick={handleSave} className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">{saveStatus || 'Save'}</button>
                <button type="button" onClick={handleNew} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">New</button>
                {savedPlans.length > 0 && (
                    <select onChange={(e) => e.target.value && handleLoad(e.target.value)} defaultValue="" className="rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent">
                        <option value="">Open saved plan…</option>
                        {savedPlans.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Add / export toolbar */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <button type="button" onClick={() => addNode('seat')} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">+ Add seat</button>
                <button type="button" onClick={() => addNode('room')} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">+ Add room</button>
                <button type="button" onClick={() => selectedId && deleteSeat(selectedId)} disabled={!selectedId} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">Delete selected</button>
                <button type="button" onClick={handleExportPng} className="ml-auto rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Export PNG</button>
            </div>

            {/* Search */}
            <div className="mt-3">
                <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Find who sits where — search by name, department or seat code…"
                    className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
                {searchTerm.trim() && (
                    <div className="mt-2 divide-y divide-line rounded-md border border-line bg-surface">
                        {searchResults.length === 0 ? (
                            <p className="p-3 text-sm text-ink/50 font-body">No matches.</p>
                        ) : (
                            searchResults.map((s) => (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => setSelectedId(s.id)}
                                    className="flex w-full items-center justify-between p-3 text-left hover:bg-base transition-colors"
                                >
                                    <span>
                                        <span className="font-mono text-xs text-accent">{s.code}</span>{' '}
                                        <span className="text-sm text-ink">{s.occupant || '(unassigned)'}</span>{' '}
                                        <span className="text-xs text-ink/40">{s.department}</span>
                                    </span>
                                    <span className="text-xs font-mono" style={{ color: STATUS_STYLES[s.status].border }}>{STATUS_STYLES[s.status].label}</span>
                                </button>
                            ))
                        )}
                    </div>
                )}
            </div>

            <div className="mt-4 flex flex-col gap-4 lg:flex-row">
                {/* Canvas */}
                <div ref={canvasWrapperRef} className="overflow-auto rounded-lg border border-line bg-base">
                    <svg
                        ref={svgRef}
                        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                        width={CANVAS_W}
                        height={CANVAS_H}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerLeave={handlePointerUp}
                        onClick={() => { setSelectedId(selectedId), console.log("Click ", selectedId) }}
                        className="bg-white"
                    >
                        {seats.map((s) => {
                            const style = STATUS_STYLES[s.status];
                            const isMatch = searchTerm.trim() && searchResults.some((r) => r.id === s.id);
                            return (
                                <g key={s.id} transform={`translate(${s.x}, ${s.y})`} onPointerDown={(e) => handlePointerDown(e, s.id)} style={{ cursor: 'move' }}>
                                    <rect
                                        width={s.w}
                                        height={s.h}
                                        rx={s.type === 'room' ? 10 : 6}
                                        fill={style.bg}
                                        stroke={selectedId === s.id || isMatch ? '#3448FF' : style.border}
                                        strokeWidth={selectedId === s.id || isMatch ? 3 : 1.5}
                                    />
                                    <text x={s.w / 2} y={18} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#14181C">{s.code}</text>
                                    {s.occupant && (
                                        <text x={s.w / 2} y={s.h / 2 + 4} textAnchor="middle" fontSize="11" fill="#14181C">
                                            {s.occupant.length > 14 ? `${s.occupant.slice(0, 13)}…` : s.occupant}
                                        </text>
                                    )}
                                    {!s.occupant && (
                                        <text x={s.w / 2} y={s.h / 2 + 4} textAnchor="middle" fontSize="10" fill="#14181C99">{style.label}</text>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* Seat detail panel */}
                {selectedSeat && (
                    <div className="w-full shrink-0 space-y-3 rounded-lg border border-line bg-surface p-4 lg:w-64">
                        <div>
                            <label className={labelClass} htmlFor="seat-code">Code</label>
                            <input id="seat-code" value={selectedSeat.code} onChange={(e) => updateSeat(selectedSeat.id, { code: e.target.value })} className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass} htmlFor="seat-occupant">Occupant name</label>
                            <input id="seat-occupant" value={selectedSeat.occupant} onChange={(e) => updateSeat(selectedSeat.id, { occupant: e.target.value })} className={inputClass} placeholder="e.g. Dr. Ada Lovelace" />
                        </div>
                        <div>
                            <label className={labelClass} htmlFor="seat-dept">Department / Team</label>
                            <input id="seat-dept" value={selectedSeat.department} onChange={(e) => updateSeat(selectedSeat.id, { department: e.target.value })} className={inputClass} placeholder="e.g. Cardiology, Engineering" />
                        </div>
                        <div>
                            <p className={labelClass}>Status</p>
                            <div className="flex gap-1.5">
                                {Object.entries(STATUS_STYLES).map(([id, style]) => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => updateSeat(selectedSeat.id, { status: id })}
                                        className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                                        style={{
                                            backgroundColor: selectedSeat.status === id ? style.border : style.bg,
                                            color: selectedSeat.status === id ? '#FFFFFF' : '#14181C',
                                        }}
                                    >
                                        {style.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className={labelClass} htmlFor="seat-notes">Notes</label>
                            <textarea id="seat-notes" value={selectedSeat.notes} onChange={(e) => updateSeat(selectedSeat.id, { notes: e.target.value })} rows={2} className={`${inputClass} resize-none`} />
                        </div>
                        <button type="button" onClick={() => deleteSeat(selectedSeat.id)} className="text-xs text-ink/50 hover:text-red-600 transition-colors">Delete this {selectedSeat.type}</button>
                    </div>
                )}
            </div>

            {/* Saved plans management (delete) */}
            {savedPlans.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink/40 font-mono">
                    {savedPlans.map((p) => (
                        <span key={p.id} className="flex items-center gap-1 rounded border border-line px-2 py-1">
                            {p.name}
                            <button type="button" onClick={() => handleDeleteSaved(p.id)} className="hover:text-red-600">✕</button>
                        </span>
                    ))}
                </div>
            )}

            {/* Share code */}
            <div className="mt-6 rounded-lg border border-line bg-surface p-4">
                <h3 className="font-display text-base text-ink">Share this floor plan</h3>
                <p className="mt-1 text-xs text-ink/50 font-body">
                    No account or server needed — this generates a text code containing the whole plan. Anyone can paste it below to load an exact copy.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={handleGenerateCode} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors">Get share code</button>
                    {shareCode && (
                        <button type="button" onClick={handleCopyCode} className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Copy code</button>
                    )}
                </div>
                {shareCode && (
                    <textarea readOnly value={shareCode} rows={3} className="mt-3 w-full resize-none rounded-md border border-line bg-base p-2 font-mono text-xs text-ink/70" />
                )}

                <div className="mt-4 border-t border-line pt-4">
                    <label className={labelClass} htmlFor="import-code">Load from a code</label>
                    <div className="flex gap-2">
                        <input id="import-code" value={importCodeInput} onChange={(e) => setImportCodeInput(e.target.value)} placeholder="Paste a share code here" className={`${inputClass} flex-1`} />
                        <button type="button" onClick={handleLoadFromCode} className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors whitespace-nowrap">Load</button>
                    </div>
                    {codeError && <p className="mt-2 text-sm text-red-600 font-body">{codeError}</p>}
                </div>
            </div>
        </div>
    );
}