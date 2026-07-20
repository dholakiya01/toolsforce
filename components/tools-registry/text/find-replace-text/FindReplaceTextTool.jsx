'use client';
import { useState, useMemo } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';
import { findAndReplace } from '@/utils/textTools';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

export default function FindReplaceTextTool() {
  const [text, setText] = useState('The quick brown fox jumps over the lazy fox.');
  const [find, setFind] = useState('fox');
  const [replace, setReplace] = useState('dog');
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [replaceAll, setReplaceAll] = useState(true);
  const { downloadAsText } = useDownload();

  const { result, count, error } = useMemo(
    () => findAndReplace(text, find, replace, { useRegex, caseSensitive, replaceAll }),
    [text, find, replace, useRegex, caseSensitive, replaceAll]
  );

  return (
    <div>
      <label className={labelClass} htmlFor="fr-input">Your text</label>
      <textarea
        id="fr-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        className={`${inputClass} resize-none mb-4`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="fr-find">Find</label>
          <input id="fr-find" value={find} onChange={(e) => setFind(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="fr-replace">Replace with</label>
          <input id="fr-replace" value={replace} onChange={(e) => setReplace(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
          <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} className="h-4 w-4 accent-accent" />
          Use regex
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
          <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="h-4 w-4 accent-accent" />
          Case-sensitive
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
          <input type="checkbox" checked={replaceAll} onChange={(e) => setReplaceAll(e.target.checked)} className="h-4 w-4 accent-accent" />
          Replace all occurrences
        </label>
      </div>

      {error && <p className="mt-2 text-sm text-red-600 font-body">{error}</p>}

      <ResultPanel
        title={`Result (${count} replacement${count === 1 ? '' : 's'})`}
        actions={
          <>
            <CopyButton text={result} />
            <DownloadButton onDownload={() => downloadAsText(result, 'replaced.txt')} />
          </>
        }
      >
        <p className="whitespace-pre-wrap rounded-md bg-base p-3 text-sm text-ink">{result}</p>
      </ResultPanel>

      <div className="mt-4">
        <ResetButton onReset={() => setText('')} label="Clear" />
      </div>
    </div>
  );
}
