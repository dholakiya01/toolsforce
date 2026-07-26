'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  insertAtHead, insertAtTail, insertAtIndex, deleteAtHead, deleteAtTail, deleteAtIndex, searchList, reverseList,
} from '@/utils/linkedListAlgorithms';

const inputClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent w-24';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

const OPERATIONS = [
  { id: 'insertHead', label: 'Insert Head', needsValue: true, run: (list, { value }) => insertAtHead(list, value) },
  { id: 'insertTail', label: 'Insert Tail', needsValue: true, run: (list, { value }) => insertAtTail(list, value) },
  { id: 'insertIndex', label: 'Insert at Index', needsValue: true, needsIndex: true, run: (list, { value, index }) => insertAtIndex(list, value, index) },
  { id: 'deleteHead', label: 'Delete Head', run: (list) => deleteAtHead(list) },
  { id: 'deleteTail', label: 'Delete Tail', run: (list) => deleteAtTail(list) },
  { id: 'deleteIndex', label: 'Delete at Index', needsIndex: true, run: (list, { index }) => deleteAtIndex(list, index) },
  { id: 'search', label: 'Search', needsValue: true, run: (list, { value }) => searchList(list, value) },
  { id: 'reverse', label: 'Reverse', run: (list) => reverseList(list) },
];

function randomList(size = 5) {
  return Array.from({ length: size }, (_, i) => ({ id: i + 1, value: Math.floor(Math.random() * 90) + 10 }));
}

export default function LinkedListVisualizerTool() {
  const [baseList, setBaseList] = useState(() => randomList());
  const [opId, setOpId] = useState('insertHead');
  const [value, setValue] = useState(42);
  const [index, setIndex] = useState(1);
  const [steps, setSteps] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [error, setError] = useState(null);

  const operation = OPERATIONS.find((o) => o.id === opId) || OPERATIONS[0];

  const handleRun = useCallback(() => {
    if (operation.needsValue && !Number.isFinite(Number(value))) {
      setError('Enter a valid number for the value.');
      return;
    }
    setError(null);
    const generated = operation.run(baseList, { value: Number(value), index: Number(index) });
    setSteps(generated);
    setCurrentStep(0);
    setPlaying(false);
    // Insert/delete/reverse persist their result as the new base list;
    // search leaves the list unchanged.
    if (!opId.startsWith('search')) {
      setBaseList(generated[generated.length - 1].list);
    }
  }, [operation, opId, baseList, value, index]);

  const handleRandomize = () => {
    setBaseList(randomList());
    setSteps(null);
  };

  useEffect(() => {
    if (!playing || !steps) return undefined;
    if (currentStep >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setCurrentStep((s) => s + 1), speed);
    return () => clearTimeout(timer);
  }, [playing, currentStep, steps, speed]);

  const stepData = steps ? steps[currentStep] : { list: baseList, active: [], message: 'Ready — run an operation to begin' };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {OPERATIONS.map((op) => (
          <button
            key={op.id}
            type="button"
            onClick={() => setOpId(op.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${opId === op.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
          >
            {op.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        {operation.needsValue && (
          <div>
            <label className={labelClass} htmlFor="ll-value">Value</label>
            <input id="ll-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
          </div>
        )}
        {operation.needsIndex && (
          <div>
            <label className={labelClass} htmlFor="ll-index">Index</label>
            <input id="ll-index" type="number" min="0" value={index} onChange={(e) => setIndex(e.target.value)} className={inputClass} />
          </div>
        )}
        <button type="button" onClick={handleRun} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
          Run {operation.label}
        </button>
        <button type="button" onClick={handleRandomize} className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">
          Randomize list
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-red-600 font-body">{error}</p>}

      {/* Chain visualization */}
      <div className="mt-6 flex flex-wrap items-center gap-1 rounded-lg border border-line bg-base p-4">
        {stepData.list.length === 0 && <p className="text-sm text-ink/40 font-mono">List is empty</p>}
        {stepData.list.map((node, i) => (
          <div key={node.id} className="flex items-center gap-1">
            <div
              className={`flex h-12 w-16 items-center justify-center rounded-md border font-mono text-sm transition-colors ${
                stepData.found === i
                  ? 'border-accent bg-accent text-white'
                  : stepData.active?.includes(i)
                  ? 'border-accent bg-accent-light text-accent-dark'
                  : 'border-line bg-surface text-ink'
              }`}
            >
              {node.value}
            </div>
            <span className="text-ink/30">→</span>
          </div>
        ))}
        <div className="rounded-md border border-dashed border-line px-3 py-2.5 font-mono text-xs text-ink/40">NULL</div>
      </div>

      {steps && (
        <>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-sm text-ink/70 font-body">{stepData.message}</p>
            <p className="font-mono text-xs text-ink/40">Step {currentStep + 1} / {steps.length}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setCurrentStep(0)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">⏮ Reset</button>
            <button type="button" onClick={() => setCurrentStep((s) => Math.max(0, s - 1))} disabled={currentStep === 0} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors disabled:opacity-40">◀ Prev</button>
            <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
              {playing ? '⏸ Pause' : '▶ Play'}
            </button>
            <button type="button" onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))} disabled={currentStep === steps.length - 1} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors disabled:opacity-40">Next ▶</button>
            <div className="ml-auto flex items-center gap-2">
              <label className="text-xs font-mono uppercase text-ink/40" htmlFor="ll-speed">Speed</label>
              <input id="ll-speed" type="range" min="100" max="1200" step="100" value={1300 - speed} onChange={(e) => setSpeed(1300 - Number(e.target.value))} className="w-28 accent-accent" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}