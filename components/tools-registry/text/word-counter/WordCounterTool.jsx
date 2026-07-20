'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import ResetButton from '@/components/tool/ResetButton';
import { analyzeText } from '@/utils/textTools';

const STAT_LABELS = [
  { key: 'words', label: 'Words' },
  { key: 'charsWithSpaces', label: 'Characters' },
  { key: 'charsNoSpaces', label: 'Characters (no spaces)' },
  { key: 'sentences', label: 'Sentences' },
  { key: 'paragraphs', label: 'Paragraphs' },
  { key: 'lines', label: 'Lines' },
];

export default function WordCounterTool() {
  const [text, setText] = useState('Paste or type your text here to see live word and character counts.');
  const stats = useMemo(() => analyzeText(text), [text]);

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="wc-input">Your text</label>
      <textarea
        id="wc-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        className="w-full resize-none rounded-md border border-line bg-surface p-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
      />

      <div className="mt-3 flex gap-2">
        <CopyButton text={text} label="Copy text" />
        <ResetButton onReset={() => setText('')} label="Clear" />
      </div>

      <ResultPanel title="Stats">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {STAT_LABELS.map((s) => (
            <div key={s.key}>
              <p className="text-xs text-ink/50 font-mono uppercase">{s.label}</p>
              <p className="mt-1 font-mono text-xl text-accent">{stats[s.key]}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm text-ink/60 font-body">
          <p>Reading time: <span className="font-mono text-ink">{stats.readingTime}</span></p>
          <p>Speaking time: <span className="font-mono text-ink">{stats.speakingTime}</span></p>
        </div>
      </ResultPanel>
    </div>
  );
}
