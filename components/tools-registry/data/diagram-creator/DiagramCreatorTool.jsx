'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import DownloadButton from '@/components/tool/DownloadButton';
import { useDiagramStore } from '@/hooks/useDiagramStore';
import { listDiagrams, deleteDiagram as deleteDiagramFromDb } from '@/utils/diagramStore';
import { SHAPES, ICONS, NODE_COLORS, textColorFor, getSvgPoint, clipLineToRect } from '@/utils/diagramElements';
import { downloadChartAsPng } from '@/utils/chartExport';
import { downloadText } from '@/utils/downloadHelpers';

const CANVAS_W = 900;
const CANVAS_H = 540;

function renderShape(node) {
    const commonProps = { fill: node.color, stroke: '#00000022', strokeWidth: 1.5 };
    switch (node.shape) {
        case 'ellipse':
            return <ellipse cx={node.w / 2} cy={node.h / 2} rx={node.w / 2} ry={node.h / 2} {...commonProps} />;
        case 'diamond':
            return <polygon points={`${node.w / 2},0 ${node.w},${node.h / 2} ${node.w / 2},${node.h} 0,${node.h / 2}`} {...commonProps} />;
        case 'rounded':
            return <rect width={node.w} height={node.h} rx={16} {...commonProps} />;
        default:
            return <rect width={node.w} height={node.h} rx={3} {...commonProps} />;
    }
}

export default function DiagramCreatorTool() {
    const store = useDiagramStore();
    const {
        diagramName, setDiagramName, nodes, edges, selectedNodeId, selectedEdgeId,
        setSelectedNodeId, setSelectedEdgeId, addNode, updateNode, addEdge, deleteSelected,
        loadDiagram, newDiagram, persist,
    } = store;

    const [connectMode, setConnectMode] = useState(false);
    const [pendingFromId, setPendingFromId] = useState(null);
    const [savedDiagrams, setSavedDiagrams] = useState([]);
    const [saveStatus, setSaveStatus] = useState('');

    const svgRef = useRef(null);
    const canvasWrapperRef = useRef(null);
    const dragRef = useRef(null); // { nodeId, offsetX, offsetY }
    const imageInputRef = useRef(null);
    const importInputRef = useRef(null);

    const refreshDiagramList = useCallback(async () => {
        try {
            setSavedDiagrams(await listDiagrams());
        } catch {
            setSavedDiagrams([]);
        }
    }, []);

    useEffect(() => {
        refreshDiagramList();
    }, [refreshDiagramList]);

    const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

    const handleSave = async () => {
        await persist();
        setSaveStatus('Saved ✓');
        setTimeout(() => setSaveStatus(''), 1500);
        refreshDiagramList();
    };

    const handleLoad = async (id) => {
        const list = await listDiagrams();
        const found = list.find((d) => d.id === id);
        if (found) loadDiagram(found);
    };

    const handleDeleteSaved = async (id) => {
        await deleteDiagramFromDb(id);
        refreshDiagramList();
    };

    // --- Canvas interaction -------------------------------------------------

    const handleNodePointerDown = (e, nodeId) => {
        e.stopPropagation();
        if (connectMode) {
            if (!pendingFromId) {
                setPendingFromId(nodeId);
            } else {
                addEdge(pendingFromId, nodeId);
                setPendingFromId(null);
            }
            return;
        }
        setSelectedNodeId(nodeId);
        setSelectedEdgeId(null);
        const node = nodes.find((n) => n.id === nodeId);
        const svg = svgRef.current;
        const pt = getSvgPoint(svg, e.clientX, e.clientY);
        dragRef.current = { nodeId, offsetX: pt.x - node.x, offsetY: pt.y - node.y };
    };

    const handleSvgPointerMove = (e) => {
        if (!dragRef.current) return;
        const svg = svgRef.current;
        const pt = getSvgPoint(svg, e.clientX, e.clientY);
        const { nodeId, offsetX, offsetY } = dragRef.current;
        updateNode(nodeId, {
            x: Math.max(0, Math.min(pt.x - offsetX, CANVAS_W - 40)),
            y: Math.max(0, Math.min(pt.y - offsetY, CANVAS_H - 40)),
        });
    };

    const handleSvgPointerUp = () => {
        dragRef.current = null;
    };

    const handleCanvasClick = () => {
        setSelectedNodeId(selectedNodeId);
        setSelectedEdgeId(selectedEdgeId);
        setPendingFromId(pendingFromId);
    };

    // Delete key removes the current selection (unless typing in a field).
    useEffect(() => {
        const onKeyDown = (e) => {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (selectedNodeId || selectedEdgeId) {
                    e.preventDefault();
                    deleteSelected();
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedNodeId, selectedEdgeId, deleteSelected]);

    // --- Node property panel actions ---------------------------------------

    const handleNodeImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file || !selectedNodeId) return;
        const reader = new FileReader();
        reader.onload = () => updateNode(selectedNodeId, { imageUrl: reader.result });
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    // --- Export --------------------------------------------------------------

    const handleExportPng = () => {
        if (canvasWrapperRef.current) downloadChartAsPng(canvasWrapperRef.current, `${diagramName || 'diagram'}.png`);
    };

    const handleExportJson = () => {
        downloadText(JSON.stringify({ name: diagramName, nodes, edges }, null, 2), `${diagramName || 'diagram'}.json`, 'application/json');
    };

    const handleImportJson = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                loadDiagram({ id: `diagram-${Date.now()}`, name: parsed.name || 'Imported diagram', nodes: parsed.nodes || [], edges: parsed.edges || [] });
            } catch {
                // Ignore malformed imports silently — the canvas just stays as-is.
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    return (
        <div>
            {/* Diagram-level toolbar */}
            <div className="flex flex-wrap items-center gap-2">
                <input
                    value={diagramName}
                    onChange={(e) => setDiagramName(e.target.value)}
                    className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button type="button" onClick={handleSave} className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
                    {saveStatus || 'Save'}
                </button>
                <button type="button" onClick={newDiagram} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">
                    New
                </button>

                {savedDiagrams.length > 0 && (
                    <select
                        onChange={(e) => e.target.value && handleLoad(e.target.value)}
                        defaultValue=""
                        className="rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                        <option value="">Open saved diagram…</option>
                        {savedDiagrams.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Node / edge toolbar */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <button type="button" onClick={() => addNode(60 + Math.random() * 40, 60 + Math.random() * 40)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">
                    + Add node
                </button>
                <button
                    type="button"
                    onClick={() => { setConnectMode((v) => !v); setPendingFromId(null); }}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${connectMode ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
                >
                    {connectMode ? (pendingFromId ? 'Click target node…' : 'Click two nodes to connect') : 'Connect nodes'}
                </button>
                <button
                    type="button"
                    onClick={deleteSelected}
                    disabled={!selectedNodeId && !selectedEdgeId}
                    className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Delete selected
                </button>
                <span className="ml-auto flex gap-2">
                    <DownloadButton onDownload={handleExportPng} label="Export PNG" />
                    <button type="button" onClick={handleExportJson} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">
                        Export JSON
                    </button>
                    <button type="button" onClick={() => importInputRef.current?.click()} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">
                        Import JSON
                    </button>
                    <input ref={importInputRef} type="file" accept="application/json" className="hidden" onChange={handleImportJson} />
                </span>
            </div>

            <p className="mt-2 text-xs text-ink/40 font-mono">
                Drag nodes to reposition · click a node/edge to select · Delete/Backspace removes selection.
            </p>

            <div className="mt-4 flex flex-col gap-4 lg:flex-row">
                {/* Canvas */}
                <div ref={canvasWrapperRef} className="overflow-auto rounded-lg border border-line bg-base">
                    <svg
                        ref={svgRef}
                        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                        width={CANVAS_W}
                        height={CANVAS_H}
                        onPointerMove={handleSvgPointerMove}
                        onPointerUp={handleSvgPointerUp}
                        onPointerLeave={handleSvgPointerUp}
                        onClick={handleCanvasClick}
                        className="bg-white"
                    >
                        <defs>
                            <marker id="diagram-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                                <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
                            </marker>
                        </defs>

                        {edges.map((edge) => {
                            const from = nodes.find((n) => n.id === edge.fromId);
                            const to = nodes.find((n) => n.id === edge.toId);
                            if (!from || !to) return null;
                            const c1 = { x: from.x + from.w / 2, y: from.y + from.h / 2 };
                            const c2 = { x: to.x + to.w / 2, y: to.y + to.h / 2 };
                            const start = clipLineToRect(c2.x, c2.y, c1.x, c1.y, from.w / 2, from.h / 2);
                            const end = clipLineToRect(c1.x, c1.y, c2.x, c2.y, to.w / 2, to.h / 2);
                            const isSelected = selectedEdgeId === edge.id;
                            return (
                                <line
                                    key={edge.id}
                                    x1={start.x}
                                    y1={start.y}
                                    x2={end.x}
                                    y2={end.y}
                                    stroke={isSelected ? '#3448FF' : '#94a3b8'}
                                    strokeWidth={isSelected ? 3 : 2}
                                    markerEnd="url(#diagram-arrow)"
                                    onClick={(e) => { e.stopPropagation(); setSelectedEdgeId(edge.id); setSelectedNodeId(null); }}
                                    style={{ cursor: 'pointer' }}
                                />
                            );
                        })}

                        {nodes.map((node) => (
                            <g
                                key={node.id}
                                transform={`translate(${node.x}, ${node.y})`}
                                onPointerDown={(e) => handleNodePointerDown(e, node.id)}
                                style={{ cursor: connectMode ? 'crosshair' : 'move' }}
                            >
                                {renderShape(node)}
                                {node.icon && (
                                    <text x={node.w / 2} y={node.h / 2 - 6} textAnchor="middle" fontSize="20">{node.icon}</text>
                                )}
                                <text
                                    x={node.w / 2}
                                    y={node.icon ? node.h / 2 + 18 : node.h / 2 + 5}
                                    textAnchor="middle"
                                    fontSize="13"
                                    fill={textColorFor(node.color)}
                                    style={{ userSelect: 'none' }}
                                >
                                    {node.label}
                                </text>
                                {node.imageUrl && (
                                    <image href={node.imageUrl} x={-10} y={-10} width={28} height={28} />
                                )}
                                {(selectedNodeId === node.id || pendingFromId === node.id) && (
                                    <rect width={node.w} height={node.h} fill="none" stroke="#3448FF" strokeWidth={2} strokeDasharray="4 3" rx={8} />
                                )}
                            </g>
                        ))}
                    </svg>
                </div>

                {/* Node property panel */}
                {selectedNode && (
                    <div className="w-full shrink-0 space-y-4 rounded-lg border border-line bg-surface p-4 lg:w-64">
                        <div>
                            <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="node-label">Label</label>
                            <input
                                id="node-label"
                                value={selectedNode.label}
                                onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                                className="w-full rounded-md border border-line bg-base p-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                            />
                        </div>

                        <div>
                            <p className="mb-1 text-xs font-mono uppercase tracking-wide text-ink/40">Shape</p>
                            <div className="flex flex-wrap gap-1.5">
                                {SHAPES.map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => updateNode(selectedNode.id, { shape: s.id })}
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${selectedNode.shape === s.id ? 'bg-accent text-white' : 'border border-line text-ink/60 hover:border-accent'}`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="mb-1 text-xs font-mono uppercase tracking-wide text-ink/40">Color</p>
                            <div className="flex flex-wrap gap-1.5">
                                {NODE_COLORS.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => updateNode(selectedNode.id, { color: c })}
                                        style={{ backgroundColor: c }}
                                        className={`h-7 w-7 rounded-full border ${selectedNode.color === c ? 'ring-2 ring-accent ring-offset-1' : 'border-line'}`}
                                        aria-label={`Set color ${c}`}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="mb-1 text-xs font-mono uppercase tracking-wide text-ink/40">Icon</p>
                            <div className="flex flex-wrap gap-1.5">
                                {ICONS.map((icon) => (
                                    <button
                                        key={icon || 'none'}
                                        type="button"
                                        onClick={() => updateNode(selectedNode.id, { icon })}
                                        className={`flex h-8 w-8 items-center justify-center rounded-md text-base transition-colors ${selectedNode.icon === icon ? 'bg-accent-light border border-accent' : 'border border-line hover:border-accent'}`}
                                    >
                                        {icon || '—'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="mb-1 text-xs font-mono uppercase tracking-wide text-ink/40">Badge image (optional)</p>
                            {selectedNode.imageUrl ? (
                                <div className="flex items-center gap-2">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={selectedNode.imageUrl} alt="" className="h-8 w-8 rounded-full border border-line object-cover" />
                                    <button type="button" onClick={() => updateNode(selectedNode.id, { imageUrl: '' })} className="text-xs text-ink/50 hover:text-red-600 transition-colors">Remove</button>
                                </div>
                            ) : (
                                <button type="button" onClick={() => imageInputRef.current?.click()} className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent transition-colors">
                                    Upload image
                                </button>
                            )}
                            <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleNodeImageUpload} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}