'use client';
import { useState, useCallback, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';

// ── Field type definitions ────────────────────────────────────────────────────
const FIELD_TYPES = [
    { value: 'string', label: 'String' },
    { value: 'number', label: 'Number' },
    { value: 'boolean', label: 'Boolean' },
    { value: 'uuid', label: 'UUID' },
    { value: 'name', label: 'Full Name' },
    { value: 'firstName', label: 'First Name' },
    { value: 'lastName', label: 'Last Name' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'url', label: 'URL' },
    { value: 'avatar', label: 'Avatar URL' },
    { value: 'address', label: 'Address' },
    { value: 'city', label: 'City' },
    { value: 'country', label: 'Country' },
    { value: 'zipCode', label: 'Zip Code' },
    { value: 'company', label: 'Company' },
    { value: 'jobTitle', label: 'Job Title' },
    { value: 'date', label: 'Date' },
    { value: 'datetime', label: 'Date & Time' },
    { value: 'timestamp', label: 'Timestamp (Unix)' },
    { value: 'price', label: 'Price' },
    { value: 'currency', label: 'Currency Code' },
    { value: 'color', label: 'Hex Color' },
    { value: 'image', label: 'Image URL' },
    { value: 'paragraph', label: 'Paragraph (Lorem)' },
    { value: 'word', label: 'Word' },
    { value: 'array_string', label: 'Array of Strings' },
    { value: 'array_number', label: 'Array of Numbers' },
    { value: 'null', label: 'Null' },
    { value: 'custom', label: 'Custom Value' },
];

// ── Data generators ───────────────────────────────────────────────────────────
const FIRST_NAMES = ['Alice', 'Bob', 'Carol', 'David', 'Emma', 'Frank', 'Grace', 'Hank', 'Iris', 'James', 'Karen', 'Leo', 'Mia', 'Noah', 'Olivia', 'Paul', 'Quinn', 'Rachel', 'Sam', 'Tara', 'Uma', 'Victor', 'Wendy', 'Xander', 'Yara', 'Zoe'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Lee', 'Walker'];
const CITIES = ['New York', 'London', 'Tokyo', 'Paris', 'Sydney', 'Berlin', 'Toronto', 'Dubai', 'Mumbai', 'Singapore', 'Seoul', 'Amsterdam', 'Barcelona', 'Chicago', 'Los Angeles'];
const COUNTRIES = ['United States', 'United Kingdom', 'Japan', 'France', 'Australia', 'Germany', 'Canada', 'UAE', 'India', 'Singapore', 'South Korea', 'Netherlands', 'Spain'];
const COMPANIES = ['Acme Corp', 'TechNova', 'DataSync', 'CloudPeak', 'NexGen Solutions', 'PixelForge', 'ByteWave', 'Quantum Labs', 'Stellar Systems', 'CodeCraft'];
const JOB_TITLES = ['Software Engineer', 'Product Manager', 'UX Designer', 'Data Analyst', 'DevOps Engineer', 'Marketing Manager', 'Sales Director', 'CTO', 'Frontend Developer', 'Backend Developer'];
const WORDS = ['apple', 'bridge', 'cloud', 'delta', 'echo', 'forest', 'glacier', 'harbor', 'island', 'jungle', 'kernel', 'lantern', 'marble', 'nebula', 'orbit', 'prism', 'quartz', 'river', 'storm', 'tunnel'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'INR', 'SGD', 'AED'];

function uid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomDate(yearsBack = 3) {
    const d = new Date(Date.now() - Math.random() * yearsBack * 365 * 86400 * 1000);
    return d.toISOString().split('T')[0];
}

function generateValue(type, customValue = '') {
    switch (type) {
        case 'string': return pick(WORDS);
        case 'number': return rand(1, 9999);
        case 'boolean': return Math.random() > 0.5;
        case 'uuid': return uid();
        case 'name': return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
        case 'firstName': return pick(FIRST_NAMES);
        case 'lastName': return pick(LAST_NAMES);
        case 'email': {
            const fn = pick(FIRST_NAMES).toLowerCase();
            const ln = pick(LAST_NAMES).toLowerCase();
            const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com', 'mail.com'];
            return `${fn}.${ln}${rand(1, 99)}@${pick(domains)}`;
        }
        case 'phone': return `+1-${rand(200, 999)}-${rand(100, 999)}-${rand(1000, 9999)}`;
        case 'url': return `https://${pick(WORDS)}.${pick(['com', 'io', 'dev', 'app', 'net'])}`;
        case 'avatar': return `https://i.pravatar.cc/150?u=${uid()}`;
        case 'address': return `${rand(1, 999)} ${pick(WORDS).charAt(0).toUpperCase() + pick(WORDS).slice(1)} St`;
        case 'city': return pick(CITIES);
        case 'country': return pick(COUNTRIES);
        case 'zipCode': return `${rand(10000, 99999)}`;
        case 'company': return pick(COMPANIES);
        case 'jobTitle': return pick(JOB_TITLES);
        case 'date': return randomDate();
        case 'datetime': return new Date(Date.now() - Math.random() * 3 * 365 * 86400 * 1000).toISOString();
        case 'timestamp': return Math.floor((Date.now() - Math.random() * 3 * 365 * 86400 * 1000) / 1000);
        case 'price': return parseFloat((Math.random() * 999 + 1).toFixed(2));
        case 'currency': return pick(CURRENCIES);
        case 'color': return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        case 'image': return `https://picsum.photos/seed/${rand(1, 1000)}/640/480`;
        case 'paragraph': return `${pick(WORDS).charAt(0).toUpperCase() + pick(WORDS).slice(1)} ${pick(WORDS)} ${pick(WORDS)} ${pick(WORDS)} ${pick(WORDS)} ${pick(WORDS)} ${pick(WORDS)} ${pick(WORDS)}.`;
        case 'word': return pick(WORDS);
        case 'array_string': return Array.from({ length: rand(2, 4) }, () => pick(WORDS));
        case 'array_number': return Array.from({ length: rand(2, 4) }, () => rand(1, 100));
        case 'null': return null;
        case 'custom': return customValue;
        default: return '';
    }
}

// ── HTTP methods / status codes ───────────────────────────────────────────────
const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const STATUS_CODES = [
    { code: 200, label: '200 OK' },
    { code: 201, label: '201 Created' },
    { code: 204, label: '204 No Content' },
    { code: 400, label: '400 Bad Request' },
    { code: 401, label: '401 Unauthorized' },
    { code: 403, label: '403 Forbidden' },
    { code: 404, label: '404 Not Found' },
    { code: 500, label: '500 Server Error' },
];

// ── Tiny ID helper ────────────────────────────────────────────────────────────
let _id = 0;
const nextId = () => `f${++_id}`;

// ── Default fields ────────────────────────────────────────────────────────────
const DEFAULT_FIELDS = [
    { id: nextId(), key: 'id', type: 'uuid', custom: '' },
    { id: nextId(), key: 'name', type: 'name', custom: '' },
    { id: nextId(), key: 'email', type: 'email', custom: '' },
    { id: nextId(), key: 'createdAt', type: 'datetime', custom: '' },
    { id: nextId(), key: 'active', type: 'boolean', custom: '' },
];

// ── Shared input classes ──────────────────────────────────────────────────────
const inputCls = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelCls = 'text-[10px] font-mono uppercase tracking-wider text-ink/40';

// ── Field row ─────────────────────────────────────────────────────────────────
function FieldRow({ field, index, total, onChange, onRemove, onMoveUp, onMoveDown }) {
    return (
        <div className="flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2">
            {/* drag handle / order */}
            <span className="w-5 shrink-0 text-center font-mono text-[10px] text-ink/30 select-none">{index + 1}</span>

            {/* key */}
            <input
                value={field.key}
                onChange={e => onChange(field.id, 'key', e.target.value)}
                placeholder="field name"
                className={`${inputCls} w-36 shrink-0`}
            />

            {/* type */}
            <select
                value={field.type}
                onChange={e => onChange(field.id, 'type', e.target.value)}
                className={`${inputCls} flex-1 min-w-0`}
            >
                {FIELD_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                ))}
            </select>

            {/* custom value input — only when type = custom */}
            {field.type === 'custom' && (
                <input
                    value={field.custom}
                    onChange={e => onChange(field.id, 'custom', e.target.value)}
                    placeholder="value"
                    className={`${inputCls} w-28 shrink-0`}
                />
            )}

            {/* reorder */}
            <div className="flex shrink-0 flex-col gap-0.5">
                <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveUp(field.id)}
                    className="flex h-4 w-5 items-center justify-center rounded text-ink/30 hover:text-ink disabled:opacity-20"
                >▲</button>
                <button
                    type="button"
                    disabled={index === total - 1}
                    onClick={() => onMoveDown(field.id)}
                    className="flex h-4 w-5 items-center justify-center rounded text-ink/30 hover:text-ink disabled:opacity-20"
                >▼</button>
            </div>

            {/* remove */}
            <button
                type="button"
                onClick={() => onRemove(field.id)}
                disabled={total === 1}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-ink/30 hover:text-red-500 disabled:opacity-20 transition-colors"
            >✕</button>
        </div>
    );
}

// ── Main tool ─────────────────────────────────────────────────────────────────
export default function ApiMockGeneratorTool() {
    // Schema config
    const [fields, setFields] = useState(DEFAULT_FIELDS);
    const [count, setCount] = useState(5);
    const [wrapKey, setWrapKey] = useState('data');
    const [wrapResponse, setWrapResponse] = useState(true);

    // API meta
    const [endpoint, setEndpoint] = useState('/api/users');
    const [method, setMethod] = useState('GET');
    const [statusCode, setStatusCode] = useState(200);

    // Output
    const [output, setOutput] = useState('');
    const [activeTab, setActiveTab] = useState('json'); // 'json' | 'curl' | 'fetch'

    const { downloadAsText } = useDownload();

    // ── Field operations ─────────────────────────────────────────────────────
    const addField = useCallback(() => {
        setFields(prev => [...prev, { id: nextId(), key: `field${prev.length + 1}`, type: 'string', custom: '' }]);
    }, []);

    const removeField = useCallback((id) => {
        setFields(prev => prev.filter(f => f.id !== id));
    }, []);

    const updateField = useCallback((id, prop, value) => {
        setFields(prev => prev.map(f => f.id === id ? { ...f, [prop]: value } : f));
    }, []);

    const moveField = useCallback((id, dir) => {
        setFields(prev => {
            const idx = prev.findIndex(f => f.id === id);
            const next = [...prev];
            const target = idx + dir;
            if (target < 0 || target >= next.length) return prev;
            [next[idx], next[target]] = [next[target], next[idx]];
            return next;
        });
    }, []);

    const resetFields = useCallback(() => {
        setFields(DEFAULT_FIELDS.map(f => ({ ...f, id: nextId() })));
        setOutput('');
    }, []);

    // ── Generate ─────────────────────────────────────────────────────────────
    const generate = useCallback(() => {
        const validFields = fields.filter(f => f.key.trim());
        const items = Array.from({ length: count }, () => {
            const obj = {};
            validFields.forEach(f => {
                obj[f.key] = generateValue(f.type, f.custom);
            });
            return obj;
        });

        let result;
        if (wrapResponse) {
            result = {
                success: true,
                status: statusCode,
                [wrapKey]: items,
                meta: {
                    total: items.length,
                    page: 1,
                    perPage: items.length,
                },
            };
        } else {
            result = items;
        }

        setOutput(JSON.stringify(result, null, 2));
    }, [fields, count, wrapKey, wrapResponse, statusCode]);

    // ── Code snippets ─────────────────────────────────────────────────────────
    const curlSnippet = useMemo(() => {
        const body = method !== 'GET' && method !== 'DELETE'
            ? `\\\n  -d '${JSON.stringify(fields.filter(f => f.key).reduce((a, f) => ({ ...a, [f.key]: generateValue(f.type, f.custom) }), {}))}'`
            : '';
        return `curl -X ${method} 'https://yourapi.com${endpoint}' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer <token>'${body}`;
    }, [method, endpoint, fields]);

    const fetchSnippet = useMemo(() => {
        const hasBody = method !== 'GET' && method !== 'DELETE';
        const bodyObj = fields.filter(f => f.key).reduce((a, f) => ({ ...a, [f.key]: generateValue(f.type, f.custom) }), {});
        return `const res = await fetch('https://yourapi.com${endpoint}', {\n  method: '${method}',\n  headers: {\n    'Content-Type': 'application/json',\n    'Authorization': 'Bearer <token>',\n  },${hasBody ? `\n  body: JSON.stringify(${JSON.stringify(bodyObj, null, 2).split('\n').join('\n  ')}),` : ''}\n});\n\nconst data = await res.json();\nconsole.log(data);`;
    }, [method, endpoint, fields]);

    // ── Tab content ───────────────────────────────────────────────────────────
    const tabContent = activeTab === 'json' ? output
        : activeTab === 'curl' ? curlSnippet
            : fetchSnippet;

    const tabLabel = activeTab === 'json' ? 'response.json'
        : activeTab === 'curl' ? 'request.sh'
            : 'request.js';

    const tabMime = activeTab === 'json' ? 'application/json'
        : activeTab === 'curl' ? 'text/plain'
            : 'text/javascript';

    return (
        <div>
            {/* ── Two-column layout ── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">

                {/* ── LEFT: Schema builder ── */}
                <div className="min-w-0">

                    {/* API meta row */}
                    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="flex flex-col gap-1">
                            <span className={labelCls}>Method</span>
                            <select value={method} onChange={e => setMethod(e.target.value)} className={inputCls}>
                                {HTTP_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1 sm:col-span-2">
                            <span className={labelCls}>Endpoint</span>
                            <input
                                value={endpoint}
                                onChange={e => setEndpoint(e.target.value)}
                                placeholder="/api/resource"
                                className={`${inputCls} w-full`}
                            />
                        </div>
                    </div>

                    {/* Fields header */}
                    <div className="mb-2 flex items-center justify-between">
                        <p className="text-sm font-medium text-ink font-body">
                            Schema Fields
                            <span className="ml-2 font-mono text-xs text-ink/30">{fields.length} field{fields.length !== 1 ? 's' : ''}</span>
                        </p>
                        <button
                            type="button"
                            onClick={addField}
                            className="flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent-light px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent hover:text-white transition-colors"
                        >
                            <span className="text-base leading-none">+</span> Add Field
                        </button>
                    </div>

                    {/* Column labels */}
                    <div className="mb-1.5 flex items-center gap-2 px-3">
                        <span className="w-5" />
                        <span className={`${labelCls} w-36`}>Key</span>
                        <span className={`${labelCls} flex-1`}>Type</span>
                        <span className="w-5" />
                        <span className="w-6" />
                    </div>

                    {/* Field rows */}
                    <div className="flex flex-col gap-1.5">
                        {fields.map((f, i) => (
                            <FieldRow
                                key={f.id}
                                field={f}
                                index={i}
                                total={fields.length}
                                onChange={updateField}
                                onRemove={removeField}
                                onMoveUp={id => moveField(id, -1)}
                                onMoveDown={id => moveField(id, 1)}
                            />
                        ))}
                    </div>

                    {/* Add field shortcut at bottom */}
                    <button
                        type="button"
                        onClick={addField}
                        className="mt-2 w-full rounded-md border border-dashed border-line py-2 text-xs text-ink/30 hover:border-accent/40 hover:text-accent transition-colors"
                    >
                        + add another field
                    </button>
                </div>

                {/* ── RIGHT: Options panel ── */}
                <div className="flex flex-col gap-4 lg:w-56">
                    <div className="rounded-lg border border-line bg-surface p-4">
                        <p className={`${labelCls} mb-3`}>Response Options</p>

                        {/* Count */}
                        <div className="mb-3 flex flex-col gap-1">
                            <label className={labelCls} htmlFor="mock-count">Records</label>
                            <div className="flex items-center gap-2">
                                <input
                                    id="mock-count"
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={count}
                                    onChange={e => setCount(Math.max(1, Math.min(100, Number(e.target.value))))}
                                    className={`${inputCls} w-20`}
                                />
                                <span className="text-xs text-ink/40">max 100</span>
                            </div>
                        </div>

                        {/* Status code */}
                        <div className="mb-3 flex flex-col gap-1">
                            <label className={labelCls}>Status Code</label>
                            <select value={statusCode} onChange={e => setStatusCode(Number(e.target.value))} className={inputCls}>
                                {STATUS_CODES.map(s => (
                                    <option key={s.code} value={s.code}>{s.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Wrap response */}
                        <div className="mb-3">
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={wrapResponse}
                                    onChange={e => setWrapResponse(e.target.checked)}
                                    className="accent-accent"
                                />
                                <span className="text-xs text-ink/70">Wrap in envelope</span>
                            </label>
                        </div>

                        {/* Wrap key */}
                        {wrapResponse && (
                            <div className="flex flex-col gap-1">
                                <label className={labelCls}>Array key</label>
                                <input
                                    value={wrapKey}
                                    onChange={e => setWrapKey(e.target.value)}
                                    placeholder="data"
                                    className={`${inputCls} w-full`}
                                />
                            </div>
                        )}
                    </div>

                    {/* Generate + Reset */}
                    <button
                        type="button"
                        onClick={generate}
                        className="w-full rounded-md bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-dark transition-colors"
                    >
                        Generate Mock
                    </button>
                    <ResetButton onReset={resetFields} label="Reset all" />
                </div>
            </div>

            {/* ── Output ── */}
            {output && (
                <ResultPanel
                    title="Mock Response"
                    actions={
                        <>
                            <CopyButton text={tabContent} />
                            <DownloadButton
                                onDownload={() => downloadAsText(tabContent, tabLabel, tabMime)}
                                label="Download"
                            />
                        </>
                    }
                >
                    {/* Tabs */}
                    <div className="mb-3 flex gap-1 border-b border-line">
                        {[
                            { key: 'json', label: 'JSON Response' },
                            { key: 'curl', label: 'cURL' },
                            { key: 'fetch', label: 'JS Fetch' },
                        ].map(t => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => setActiveTab(t.key)}
                                className={`px-4 py-2 text-xs font-medium border-b-2 -mb-px transition-colors ${activeTab === t.key
                                    ? 'border-accent text-accent'
                                    : 'border-transparent text-ink/40 hover:text-ink'
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Stats bar — JSON tab only */}
                    {activeTab === 'json' && (
                        <div className="mb-3 flex flex-wrap gap-3">
                            {(() => {
                                try {
                                    const parsed = JSON.parse(output);
                                    const arr = wrapResponse ? parsed[wrapKey] : parsed;
                                    return (
                                        <>
                                            <span className="rounded-md bg-accent-light px-2.5 py-1 font-mono text-xs text-accent">
                                                {Array.isArray(arr) ? arr.length : 0} records
                                            </span>
                                            <span className="rounded-md bg-base px-2.5 py-1 font-mono text-xs text-ink/50">
                                                {fields.filter(f => f.key).length} fields
                                            </span>
                                            <span className="rounded-md bg-base px-2.5 py-1 font-mono text-xs text-ink/50">
                                                {(new Blob([output]).size / 1024).toFixed(1)} KB
                                            </span>
                                            <span className={`rounded-md px-2.5 py-1 font-mono text-xs ${statusCode < 300 ? 'bg-green-50 text-success' : 'bg-red-50 text-red-600'
                                                }`}>
                                                {statusCode}
                                            </span>
                                            <span className="rounded-md bg-base px-2.5 py-1 font-mono text-xs text-ink/50">
                                                {method} {endpoint}
                                            </span>
                                        </>
                                    );
                                } catch { return null; }
                            })()}
                        </div>
                    )}

                    <pre className="max-h-[480px] overflow-auto rounded-md bg-base p-3 font-mono text-xs text-ink/80 leading-relaxed">
                        {tabContent}
                    </pre>
                </ResultPanel>
            )}
        </div>
    );
}