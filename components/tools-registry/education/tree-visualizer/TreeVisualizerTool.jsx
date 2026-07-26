'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  insertBST, searchBST, inorderTraversal, preorderTraversal, postorderTraversal, levelOrderTraversal, layoutTree,
} from '@/utils/treeAlgorithms';

const inputClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent w-24';

const SPACING_X = 64;
const SPACING_Y = 70;
const PAD = 32;

function flattenNodes(node, acc = []) {
  if (!node) return acc;
  acc.push(node);
  flattenNodes(node.left, acc);
  flattenNodes(node.right, acc);
  return acc;
}

function collectEdges(node, acc = []) {
  if (!node) return acc;
  if (node.left) acc.push([node, node.left]);
  if (node.right) acc.push([node, node.right]);
  collectEdges(node.left, acc);
  collectEdges(node.right, acc);
  return acc;
}

function TreeCanvas({ root, active = [], foundId = null }) {
  if (!root) {
    return <p className="p-10 text-center text-sm text-ink/40 font-mono">Tree is empty — insert a value to begin</p>;
  }

  const positions = layoutTree(root);
  const xs = Array.from(positions.values()).map((p) => p.x);
  const ys = Array.from(positions.values()).map((p) => p.y);
  const width = (Math.max(...xs) + 1) * SPACING_X + PAD * 2;
  const height = (Math.max(...ys) + 1) * SPACING_Y + PAD * 2;

  const px = (id) => positions.get(id).x * SPACING_X + PAD;
  const py = (id) => positions.get(id).y * SPACING_Y + PAD;

  const edges = collectEdges(root);
  const nodes = flattenNodes(root);

  return (
    <svg width={width} height={height} className="mx-auto block">
      {edges.map(([p, c]) => (
        <line key={`${p.id}-${c.id}`} x1={px(p.id)} y1={py(p.id)} x2={px(c.id)} y2={py(c.id)} stroke="#94a3b8" strokeWidth={2} />
      ))}
      {nodes.map((n) => {
        const isFound = foundId === n.id;
        const isActive = active.includes(n.id);
        return (
          <g key={n.id}>
            <circle
              cx={px(n.id)}
              cy={py(n.id)}
              r={20}
              fill={isFound ? '#3448FF' : isActive ? '#EEF0FF' : '#FFFFFF'}
              stroke={isFound || isActive ? '#3448FF' : '#E4E7E4'}
              strokeWidth={2}
            />
            <text x={px(n.id)} y={py(n.id) + 5} textAnchor="middle" fontSize="13" fill={isFound ? '#FFFFFF' : '#14181C'}>
              {n.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const TRAVERSALS = [
  { id: 'inorder', label: 'Inorder', run: inorderTraversal },
  { id: 'preorder', label: 'Preorder', run: preorderTraversal },
  { id: 'postorder', label: 'Postorder', run: postorderTraversal },
  { id: 'levelorder', label: 'Level Order', run: levelOrderTraversal },
];

export default function TreeVisualizerTool() {
  const [root, setRoot] = useState(null);
  const [value, setValue] = useState(50);
  const [steps, setSteps] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [error, setError] = useState(null);

  const handleInsert = () => {
    const v = Number(value);
    if (!Number.isFinite(v)) {
      setError('Enter a valid number.');
      return;
    }
    setError(null);
    const { steps: generated, root: newRoot } = insertBST(root, v);
    setRoot(newRoot);
    setSteps(generated);
    setCurrentStep(0);
    setPlaying(false);
  };

  const handleSearch = () => {
    const v = Number(value);
    if (!Number.isFinite(v)) {
      setError('Enter a valid number.');
      return;
    }
    setError(null);
    setSteps(searchBST(root, v));
    setCurrentStep(0);
    setPlaying(false);
  };

  const handleTraversal = (run) => {
    setError(null);
    setSteps(run(root));
    setCurrentStep(0);
    setPlaying(false);
  };

  const handleRandomTree = () => {
    const values = Array.from({ length: 7 }, () => Math.floor(Math.random() * 90) + 10);
    let newRoot = null;
    values.forEach((v) => {
      newRoot = insertBST(newRoot, v).root;
    });
    setRoot(newRoot);
    setSteps(null);
  };

  const handleClear = () => {
    setRoot(null);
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

  const stepData = steps ? steps[currentStep] : { root, active: [], message: 'Ready — insert a value or run a traversal' };

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1" htmlFor="tree-value">Value</label>
          <input id="tree-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
        </div>
        <button type="button" onClick={handleInsert} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors">Insert</button>
        <button type="button" onClick={handleSearch} className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Search</button>
        <button type="button" onClick={handleRandomTree} className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors">Random tree</button>
        <button type="button" onClick={handleClear} className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink hover:border-accent hover:text-red-600 transition-colors">Clear</button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {TRAVERSALS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => handleTraversal(t.run)}
            className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink/70 hover:border-accent hover:text-accent transition-colors"
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-2 text-sm text-red-600 font-body">{error}</p>}

      <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-base p-4">
        <TreeCanvas root={stepData.root ?? root} active={stepData.active || []} foundId={stepData.found ?? null} />
      </div>

      {stepData.visited && (
        <p className="mt-2 font-mono text-xs text-ink/50">Visited so far: {stepData.visited.join(', ')}</p>
      )}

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
              <label className="text-xs font-mono uppercase text-ink/40" htmlFor="tree-speed">Speed</label>
              <input id="tree-speed" type="range" min="100" max="1200" step="100" value={1300 - speed} onChange={(e) => setSpeed(1300 - Number(e.target.value))} className="w-28 accent-accent" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}