'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import ResetButton from '@/components/tool/ResetButton';
import { reverseCharacters, reverseWords, reverseLines } from '@/utils/textTools';

const MODES = [
  { id: 'characters', label: 'Reverse characters', fn: reverseCharacters },
  { id: 'words', label: 'Reverse word order', fn: reverseWords },
  { id: 'lines', label: 'Reverse line order', fn: reverseLines },
];

export default function TextReverserTool() {
  const [text, setText] = useState('The quick brown fox jumps over the lazy dog');
  const [mode, setMode] = useState('characters');

  const output = useMemo(() => {
    const active = MODES.find((m) => m.id === mode) || MODES[0];
    return active.fn(text);
  }, [text, mode]);

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="rev-input">Your text</label>
      <textarea
        id="rev-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        className="w-full resize-none rounded-md border border-line bg-surface p-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              mode === m.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <ResultPanel title="Result" actions={<CopyButton text={output} />}>
        <p className="whitespace-pre-wrap rounded-md bg-base p-3 text-sm text-ink">{output}</p>
      </ResultPanel>

      <div className="mt-4">
        <ResetButton onReset={() => setText('')} label="Clear" />
      </div>
    </div>
  );
}
