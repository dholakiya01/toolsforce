'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';
import { removeDuplicateLines } from '@/utils/textTools';

export default function DuplicateLineRemoverTool() {
  const [text, setText] = useState('apple\nbanana\nApple\ncherry\nbanana\napple');
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const { downloadAsText } = useDownload();

  const output = useMemo(
    () => removeDuplicateLines(text, { caseInsensitive, trimLines }),
    [text, caseInsensitive, trimLines]
  );

  const originalCount = text ? text.split('\n').length : 0;
  const outputCount = output ? output.split('\n').filter(Boolean).length : 0;

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2 font-body" htmlFor="dedupe-input">Your text (one item per line)</label>
      <textarea
        id="dedupe-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        spellCheck={false}
        className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
      />

      <div className="mt-3 flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
          <input type="checkbox" checked={caseInsensitive} onChange={(e) => setCaseInsensitive(e.target.checked)} className="h-4 w-4 accent-accent" />
          Case-insensitive
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
          <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="h-4 w-4 accent-accent" />
          Trim whitespace
        </label>
      </div>

      <ResultPanel
        title={`Result (${outputCount} of ${originalCount} lines kept)`}
        actions={
          <>
            <CopyButton text={output} />
            <DownloadButton onDownload={() => downloadAsText(output, 'deduplicated.txt')} />
          </>
        }
      >
        <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-md bg-base p-3 font-mono text-xs text-ink/80">{output}</pre>
      </ResultPanel>

      <div className="mt-4">
        <ResetButton onReset={() => setText('')} label="Clear" />
      </div>
    </div>
  );
}
