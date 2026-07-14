'use client';
import { useState, useCallback, useMemo, useRef } from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts';
import DragDropZone from '@/components/tool/DragDropZone';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { parseSpreadsheetFile, detectColumns } from '@/utils/excelParser';
import { downloadChartAsPng } from '@/utils/chartExport';

const MAX_CHART_ROWS = 200;
const CHART_COLORS = ['#3448FF', '#F5A623', '#1E9E6B', '#E5484D', '#9333EA', '#0EA5E9'];

const CHART_TYPES = [
    { id: 'bar', label: 'Bar' },
    { id: 'line', label: 'Line' },
    { id: 'area', label: 'Area' },
    { id: 'pie', label: 'Pie' },
];

export default function DataVisualizationTool() {
    const [fileName, setFileName] = useState('');
    const [sheetName, setSheetName] = useState('');
    const [rows, setRows] = useState([]);
    const [columns, setColumns] = useState([]);
    const [numericColumns, setNumericColumns] = useState([]);
    const [xKey, setXKey] = useState('');
    const [yKeys, setYKeys] = useState([]);
    const [chartType, setChartType] = useState('bar');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const chartWrapperRef = useRef(null);

    const processFile = useCallback(async (selectedFile) => {
        setError(null);
        setLoading(true);
        try {
            const parsed = await parseSpreadsheetFile(selectedFile);
            if (!parsed.rows.length) {
                setError('That file has no rows to chart.');
                setLoading(false);
                return;
            }
            const { columns: cols, numericColumns: numCols } = detectColumns(parsed.rows);
            setFileName(selectedFile.name);
            setSheetName(parsed.sheetName);
            setRows(parsed.rows);
            setColumns(cols);
            setNumericColumns(numCols);
            setXKey(cols.find((c) => !numCols.includes(c)) || cols[0] || '');
            setYKeys(numCols.slice(0, 2));
        } catch {
            setError("Could not read that file — make sure it's a valid .xlsx, .xls or .csv file.");
        } finally {
            setLoading(false);
        }
    }, []);

    const toggleYKey = (col) => {
        setYKeys((prev) => (prev.includes(col) ? prev.filter((k) => k !== col) : [...prev, col]));
    };

    const chartRows = useMemo(() => rows.slice(0, MAX_CHART_ROWS), [rows]);
    const truncated = rows.length > MAX_CHART_ROWS;

    const pieData = useMemo(() => {
        if (!yKeys.length || !xKey) return [];
        const key = yKeys[0];
        const map = new Map();
        chartRows.forEach((row) => {
            const name = String(row[xKey] ?? 'Unknown');
            const value = Number(row[key]) || 0;
            map.set(name, (map.get(name) || 0) + value);
        });
        return Array.from(map, ([name, value]) => ({ name, value }));
    }, [chartRows, xKey, yKeys]);

    const hasChartableData = rows.length > 0 && xKey && yKeys.length > 0;

    const handleDownloadChart = () => {
        downloadChartAsPng(chartWrapperRef.current, `chart-${chartType}.png`);
    };

    const handleReset = () => {
        setFileName('');
        setSheetName('');
        setRows([]);
        setColumns([]);
        setNumericColumns([]);
        setXKey('');
        setYKeys([]);
        setChartType('bar');
        setError(null);
    };

    const renderChart = () => {
        const commonProps = { data: chartRows, margin: { top: 10, right: 20, left: 0, bottom: 10 } };

        if (chartType === 'pie') {
            return (
                <PieChart>
                    <Tooltip />
                    <Legend />
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={120} label>
                        {pieData.map((entry, i) => (
                            <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                    </Pie>
                </PieChart>
            );
        }

        if (chartType === 'line') {
            return (
                <LineChart {...commonProps}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E7E4" />
                    <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    {yKeys.map((key, i) => (
                        <Line key={key} type="monotone" dataKey={key} stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2} dot={false} />
                    ))}
                </LineChart>
            );
        }

        if (chartType === 'area') {
            return (
                <AreaChart {...commonProps}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E7E4" />
                    <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    {yKeys.map((key, i) => (
                        <Area
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={CHART_COLORS[i % CHART_COLORS.length]}
                            fill={CHART_COLORS[i % CHART_COLORS.length]}
                            fillOpacity={0.25}
                        />
                    ))}
                </AreaChart>
            );
        }

        return (
            <BarChart {...commonProps}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7E4" />
                <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                {yKeys.map((key, i) => (
                    <Bar key={key} dataKey={key} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
            </BarChart>
        );
    };

    return (
        <div>
            {!fileName && (
                <DragDropZone
                    onFile={processFile}
                    accept=".xlsx,.xls,.csv"
                    hint="Excel (.xlsx / .xls) or CSV file"
                />
            )}

            {loading && <p className="mt-3 text-sm text-ink/60 font-mono">Reading your file…</p>}
            {error && <p className="mt-3 text-sm text-red-600 font-body">{error}</p>}

            {fileName && (
                <>
                    <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-4">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">{fileName}</p>
                            <p className="text-xs text-ink/50 font-mono">
                                Sheet &ldquo;{sheetName}&rdquo; · {rows.length} rows · {columns.length} columns
                            </p>
                        </div>
                        <ResetButton onReset={handleReset} label="Upload a different file" />
                    </div>

                    {numericColumns.length === 0 ? (
                        <p className="mt-4 text-sm text-ink/60 font-body">
                            No numeric columns were detected in this file, so there's nothing to chart yet —
                            double-check that your numbers aren't stored as text.
                        </p>
                    ) : (
                        <>
                            {/* Chart type */}
                            <div className="mt-6 flex flex-wrap gap-2">
                                {CHART_TYPES.map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setChartType(t.id)}
                                        className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${chartType === t.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'
                                            }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>

                            {/* Axis pickers */}
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="x-axis">
                                        X-axis {chartType === 'pie' && '(labels)'}
                                    </label>
                                    <select
                                        id="x-axis"
                                        value={xKey}
                                        onChange={(e) => setXKey(e.target.value)}
                                        className="w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                                    >
                                        {columns.map((col) => (
                                            <option key={col} value={col}>{col}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <p className="text-xs font-mono uppercase tracking-wide text-ink/40 mb-1">
                                        Y-axis {chartType === 'pie' ? '(first selected is used)' : '(select one or more)'}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {numericColumns.map((col) => (
                                            <button
                                                key={col}
                                                type="button"
                                                onClick={() => toggleYKey(col)}
                                                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${yKeys.includes(col) ? 'bg-accent-light text-accent-dark border border-accent' : 'border border-line text-ink/60 hover:border-accent'
                                                    }`}
                                            >
                                                {col}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {truncated && (
                                <p className="mt-3 text-xs text-ink/40 font-mono">
                                    Showing the first {MAX_CHART_ROWS} rows of {rows.length} in the chart.
                                </p>
                            )}

                            {/* Chart */}
                            <ResultPanel
                                title="Chart preview"
                                actions={<DownloadButton onDownload={handleDownloadChart} label="Download PNG" disabled={!hasChartableData} />}
                            >
                                {hasChartableData ? (
                                    <div ref={chartWrapperRef} className="h-96 w-full rounded-md border border-line bg-white p-2">
                                        <ResponsiveContainer width="100%" height="100%">
                                            {renderChart()}
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <p className="p-6 text-center text-sm text-ink/50 font-body">
                                        Pick an X-axis column and at least one Y-axis column to see your chart.
                                    </p>
                                )}
                            </ResultPanel>

                            {/* Data preview */}
                            <div className="mt-6">
                                <h3 className="font-display text-base text-ink">Data preview</h3>
                                <div className="mt-3 overflow-x-auto rounded-lg border border-line">
                                    <table className="w-full text-sm">
                                        <thead className="bg-base text-left text-xs uppercase tracking-wider text-ink/50">
                                            <tr>
                                                {columns.map((col) => (
                                                    <th key={col} className="p-3 whitespace-nowrap">{col}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-line">
                                            {rows.slice(0, 8).map((row, i) => (
                                                // eslint-disable-next-line react/no-array-index-key
                                                <tr key={i}>
                                                    {columns.map((col) => (
                                                        <td key={col} className="p-3 whitespace-nowrap text-ink/70 font-mono text-xs">
                                                            {String(row[col])}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {rows.length > 8 && (
                                    <p className="mt-2 text-xs text-ink/40 font-mono">Showing 8 of {rows.length} rows.</p>
                                )}
                            </div>
                        </>
                    )}
                </>
            )}
        </div>
    );
}