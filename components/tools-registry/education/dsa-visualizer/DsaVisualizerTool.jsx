'use client';
import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  bubbleSort, selectionSort, insertionSort, quickSort, mergeSort,
  linearSearch, binarySearch, arrayInsert, arrayDelete,
} from '@/utils/dsaAlgorithms';
import { COMPLEXITY, COMPLEXITY_TABLE_ORDER } from '@/utils/complexity';

const inputClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

const CATEGORIES = {
  sorting: {
    label: 'Sorting',
    algorithms: [
      { id: 'bubble', label: 'Bubble Sort', run: (arr) => bubbleSort(arr) },
      { id: 'selection', label: 'Selection Sort', run: (arr) => selectionSort(arr) },
      { id: 'insertion', label: 'Insertion Sort', run: (arr) => insertionSort(arr) },
      { id: 'quick', label: 'Quick Sort', run: (arr) => quickSort(arr) },
      { id: 'merge', label: 'Merge Sort', run: (arr) => mergeSort(arr) },
    ],
  },
  searching: {
    label: 'Searching',
    algorithms: [
      { id: 'linear', label: 'Linear Search', needsTarget: true, run: (arr, { target }) => linearSearch(arr, target) },
      { id: 'binary', label: 'Binary Search', needsTarget: true, run: (arr, { target }) => binarySearch(arr, target) },
    ],
  },
  array: {
    label: 'Array Operations',
    algorithms: [
      { id: 'insert', label: 'Insert at Index', needsValue: true, needsIndex: true, run: (arr, { value, index }) => arrayInsert(arr, value, index) },
      { id: 'delete', label: 'Delete at Index', needsIndex: true, run: (arr, { index }) => arrayDelete(arr, index) },
    ],
  },
};

const EXTRA_MODES = [
  { id: 'stack', label: 'Stack' },
  { id: 'queue', label: 'Queue' },
  { id: 'complexity', label: 'Time Complexity' },
];

function parseArrayInput(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
}

function randomArray(size = 8) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

function barColor(idx, s) {
  if (s.found === idx) return 'bg-accent';
  if (s.sorted?.includes(idx)) return 'bg-success';
  if (s.pivot === idx) return 'bg-purple-500';
  if (s.swapped?.includes(idx)) return 'bg-signal';
  if (s.active?.includes(idx)) return 'bg-accent/50';
  return 'bg-ink/10';
}

function ComplexityBadge({ id }) {
  const c = COMPLEXITY[id];
  if (!c) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-3 rounded-md border border-line bg-base px-3 py-2 text-xs font-mono">
      <span className="text-ink/40">Time complexity —</span>
      <span>Best <b className="text-success">{c.best}</b></span>
      <span>Average <b className="text-signal">{c.average}</b></span>
      <span>Worst <b className="text-red-600">{c.worst}</b></span>
      <span>Space <b className="text-accent">{c.space}</b></span>
    </div>
  );
}

export default function DsaVisualizerTool() {
  const [mode, setMode] = useState('sorting');

  // Sorting / Searching / Array Operations state
  const [algoId, setAlgoId] = useState('bubble');
  const [arrayInput, setArrayInput] = useState('5, 2, 9, 1, 5, 6, 8, 3');
  const [target, setTarget] = useState(9);
  const [value, setValue] = useState(42);
  const [index, setIndex] = useState(2);
  const [steps, setSteps] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [error, setError] = useState(null);

  // Stack state
  const [stack, setStack] = useState([3, 7, 2]);
  const [stackInput, setStackInput] = useState(5);
  const [stackHighlight, setStackHighlight] = useState(null);
  const [stackMessage, setStackMessage] = useState('Stack ready — push a value to begin');

  // Queue state
  const [queue, setQueue] = useState([3, 7, 2]);
  const [queueInput, setQueueInput] = useState(5);
  const [queueHighlight, setQueueHighlight] = useState(null);
  const [queueMessage, setQueueMessage] = useState('Queue ready — enqueue a value to begin');

  const isAlgoMode = Object.prototype.hasOwnProperty.call(CATEGORIES, mode);
  const category = isAlgoMode ? CATEGORIES[mode] : null;
  const algorithm = category ? category.algorithms.find((a) => a.id === algoId) || category.algorithms[0] : null;

  const handleModeChange = (id) => {
    setMode(id);
    if (Object.prototype.hasOwnProperty.call(CATEGORIES, id)) {
      setAlgoId(CATEGORIES[id].algorithms[0].id);
      setSteps(null);
      setPlaying(false);
    }
  };

  const handleRun = useCallback(() => {
    const arr = parseArrayInput(arrayInput);
    if (!arr.length) {
      setError('Enter at least one number (comma-separated).');
      return;
    }
    if (arr.length > 20) {
      setError('Keep it to 20 numbers or fewer so the bars stay readable.');
      return;
    }
    setError(null);
    const generated = algorithm.run(arr, { target: Number(target), value: Number(value), index: Number(index) });
    setSteps(generated);
    setCurrentStep(0);
    setPlaying(false);
  }, [arrayInput, algorithm, target, value, index]);

  const handleRandomize = () => setArrayInput(randomArray().join(', '));

  useEffect(() => {
    if (!playing || !steps) return undefined;
    if (currentStep >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setCurrentStep((s) => s + 1), speed);
    return () => clearTimeout(timer);
  }, [playing, currentStep, steps, speed]);

  const stepData = steps ? steps[currentStep] : null;
  const maxValue = useMemo(() => (stepData ? Math.max(...stepData.array, 1) : 1), [stepData]);

  // --- Stack actions ---
  const handlePush = () => {
    const v = Number(stackInput);
    if (!Number.isFinite(v)) return;
    setStack((prev) => {
      const next = [...prev, v];
      setStackHighlight(next.length - 1);
      return next;
    });
    setStackMessage(`Pushed ${v} onto the top of the stack`);
  };
  const handlePop = () => {
    if (!stack.length) {
      setStackMessage('Stack is empty — nothing to pop');
      return;
    }
    const popped = stack[stack.length - 1];
    setStack((prev) => prev.slice(0, -1));
    setStackHighlight(null);
    setStackMessage(`Popped ${popped} off the top of the stack`);
  };
  const handleStackPeek = () => {
    if (!stack.length) {
      setStackMessage('Stack is empty — nothing to peek');
      return;
    }
    setStackHighlight(stack.length - 1);
    setStackMessage(`Top of stack is ${stack[stack.length - 1]}`);
  };

  // --- Queue actions ---
  const handleEnqueue = () => {
    const v = Number(queueInput);
    if (!Number.isFinite(v)) return;
    setQueue((prev) => {
      const next = [...prev, v];
      setQueueHighlight(next.length - 1);
      return next;
    });
    setQueueMessage(`Enqueued ${v} at the rear`);
  };
  const handleDequeue = () => {
    if (!queue.length) {
      setQueueMessage('Queue is empty — nothing to dequeue');
      return;
    }
    const front = queue[0];
    setQueue((prev) => prev.slice(1));
    setQueueHighlight(null);
    setQueueMessage(`Dequeued ${front} from the front`);
  };
  const handleQueuePeek = () => {
    if (!queue.length) {
      setQueueMessage('Queue is empty — nothing to peek');
      return;
    }
    setQueueHighlight(0);
    setQueueMessage(`Front of queue is ${queue[0]}`);
  };

  return (
    <div>
      {/* Mode tabs */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(CATEGORIES).map(([id, cat]) => (
          <button
            key={id}
            type="button"
            onClick={() => handleModeChange(id)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
          >
            {cat.label}
          </button>
        ))}
        {EXTRA_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleModeChange(m.id)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${mode === m.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* --- Sorting / Searching / Array Operations --- */}
      {isAlgoMode && (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="dsa-algo">Algorithm</label>
              <select id="dsa-algo" value={algoId} onChange={(e) => setAlgoId(e.target.value)} className={`${inputClass} w-full`}>
                {category.algorithms.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="dsa-array">Array (comma-separated numbers)</label>
              <div className="flex gap-2">
                <input id="dsa-array" value={arrayInput} onChange={(e) => setArrayInput(e.target.value)} className={`${inputClass} flex-1`} />
                <button type="button" onClick={handleRandomize} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">
                  Randomize
                </button>
              </div>
            </div>

            {algorithm.needsTarget && (
              <div>
                <label className={labelClass} htmlFor="dsa-target">Search for value</label>
                <input id="dsa-target" type="number" value={target} onChange={(e) => setTarget(e.target.value)} className={`${inputClass} w-full`} />
              </div>
            )}
            {algorithm.needsValue && (
              <div>
                <label className={labelClass} htmlFor="dsa-value">Value to insert</label>
                <input id="dsa-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} className={`${inputClass} w-full`} />
              </div>
            )}
            {algorithm.needsIndex && (
              <div>
                <label className={labelClass} htmlFor="dsa-index">Index</label>
                <input id="dsa-index" type="number" min="0" value={index} onChange={(e) => setIndex(e.target.value)} className={`${inputClass} w-full`} />
              </div>
            )}
          </div>

          <ComplexityBadge id={algoId} />

          {error && <p className="mt-2 text-sm text-red-600 font-body">{error}</p>}

          <div className="mt-4">
            <button type="button" onClick={handleRun} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors">
              Run {algorithm.label}
            </button>
          </div>

          {stepData && (
            <>
              <div className="mt-6 flex h-56 items-end justify-center gap-2 rounded-lg border border-line bg-base p-4">
                {stepData.array.map((val, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <span className="font-mono text-xs text-ink/60">{val}</span>
                    <div
                      className={`w-8 rounded-t transition-all duration-200 ${barColor(i, stepData)}`}
                      style={{ height: `${Math.max((val / maxValue) * 160, 6)}px` }}
                    />
                    <span className="font-mono text-[10px] text-ink/30">{i}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm text-ink/70 font-body">{stepData.message}</p>
                <p className="font-mono text-xs text-ink/40">Step {currentStep + 1} / {steps.length}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setCurrentStep(0)} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">⏮ Reset</button>
                <button type="button" onClick={() => setCurrentStep((s) => Math.max(0, s - 1))} disabled={currentStep === 0} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors disabled:opacity-40">◀ Prev</button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
                >
                  {playing ? '⏸ Pause' : '▶ Play'}
                </button>
                <button type="button" onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))} disabled={currentStep === steps.length - 1} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors disabled:opacity-40">Next ▶</button>

                <div className="ml-auto flex items-center gap-2">
                  <label className="text-xs font-mono uppercase text-ink/40" htmlFor="dsa-speed">Speed</label>
                  <input id="dsa-speed" type="range" min="100" max="1200" step="100" value={1300 - speed} onChange={(e) => setSpeed(1300 - Number(e.target.value))} className="w-28 accent-accent" />
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* --- Stack --- */}
      {mode === 'stack' && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" value={stackInput} onChange={(e) => setStackInput(e.target.value)} className={`${inputClass} w-24`} />
            <button type="button" onClick={handlePush} className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">Push</button>
            <button type="button" onClick={handlePop} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">Pop</button>
            <button type="button" onClick={handleStackPeek} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">Peek</button>
          </div>

          <ComplexityBadge id="stack-push" />
          <p className="mt-3 text-sm text-ink/70 font-body">{stackMessage}</p>

          <div className="mt-4 flex min-h-[16rem] flex-col-reverse items-center justify-start gap-1.5 rounded-lg border border-line bg-base p-4">
            {stack.length === 0 && <p className="text-sm text-ink/40 font-mono">Stack is empty</p>}
            {stack.map((v, i) => (
              <div key={i} className="flex items-center gap-2">
                {i === stack.length - 1 && <span className="font-mono text-[10px] text-accent">TOP</span>}
                <div className={`flex h-10 w-28 items-center justify-center rounded-md border font-mono text-sm transition-colors ${i === stackHighlight ? 'border-accent bg-accent-light text-accent-dark' : 'border-line bg-surface text-ink'}`}>
                  {v}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- Queue --- */}
      {mode === 'queue' && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" value={queueInput} onChange={(e) => setQueueInput(e.target.value)} className={`${inputClass} w-24`} />
            <button type="button" onClick={handleEnqueue} className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-dark transition-colors">Enqueue</button>
            <button type="button" onClick={handleDequeue} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">Dequeue</button>
            <button type="button" onClick={handleQueuePeek} className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent transition-colors">Peek Front</button>
          </div>

          <ComplexityBadge id="queue-enqueue" />
          <p className="mt-3 text-sm text-ink/70 font-body">{queueMessage}</p>

          <div className="mt-4 flex min-h-[8rem] items-center justify-start gap-1.5 overflow-x-auto rounded-lg border border-line bg-base p-4">
            {queue.length === 0 && <p className="text-sm text-ink/40 font-mono">Queue is empty</p>}
            {queue.map((v, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="font-mono text-[10px] text-accent">
                  {i === 0 ? 'FRONT' : i === queue.length - 1 ? 'REAR' : '\u00A0'}
                </span>
                <div className={`flex h-12 w-16 items-center justify-center rounded-md border font-mono text-sm transition-colors ${i === queueHighlight ? 'border-accent bg-accent-light text-accent-dark' : 'border-line bg-surface text-ink'}`}>
                  {v}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- Time Complexity reference --- */}
      {mode === 'complexity' && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-sm">
            <thead className="bg-base text-left text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="p-3">Operation</th>
                <th className="p-3">Best</th>
                <th className="p-3">Average</th>
                <th className="p-3">Worst</th>
                <th className="p-3">Space</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {COMPLEXITY_TABLE_ORDER.map((id) => {
                const c = COMPLEXITY[id];
                return (
                  <tr key={id}>
                    <td className="p-3 font-medium text-ink">{c.name}</td>
                    <td className="p-3 font-mono text-success">{c.best}</td>
                    <td className="p-3 font-mono text-signal">{c.average}</td>
                    <td className="p-3 font-mono text-red-600">{c.worst}</td>
                    <td className="p-3 font-mono text-accent">{c.space}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}