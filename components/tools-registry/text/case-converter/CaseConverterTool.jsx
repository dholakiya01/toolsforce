'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import ResetButton from '@/components/tool/ResetButton';
import { toTitleCase, toSentenceCase, toCamelCase, toSnakeCase, toKebabCase, toAlternatingCase } from '@/utils/textTools';

const CASES = [
  { id: 'upper', label: 'UPPERCASE', fn: (s) => s.toUpperCase() },
  { id: 'lower', label: 'lowercase', fn: (s) => s.toLowerCase() },
  { id: 'title', label: 'Title Case', fn: toTitleCase },
  { id: 'sentence', label: 'Sentence case', fn: toSentenceCase },
  { id: 'camel', label: 'camelCase', fn: toCamelCase },
  { id: 'snake', label: 'snake_case', fn: toSnakeCase },
  { id: 'kebab', label: 'kebab-case', fn: toKebabCase },
  { id: 'alternating', label: 'aLtErNaTiNg', fn: toAlternatingCase },
];

export default function CaseConverterTool() {
  const [text, setText] = useState('The Quick Brown Fox Jumps Over The Lazy Dog');
  const [caseId, setCaseId] = useState('upper');

  const output = useMemo(() => {
    const active = CASES.find((c) => c.id === caseId) || CASES[0];
    return active.fn(text);
  }, [text, caseId]);

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="cc-input">Your text</label>
      <textarea
        id="cc-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        className="w-full resize-none rounded-md border border-line bg-surface p-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCaseId(c.id)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              caseId === c.id ? 'bg-accent text-white' : 'border border-line text-ink/70 hover:border-accent'
            }`}
          >
            {c.label}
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
