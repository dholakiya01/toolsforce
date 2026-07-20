'use client';
import { useState, useMemo, useCallback } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import { useDownload } from '@/hooks/useDownload';
import { generateLoremIpsum } from '@/utils/textTools';

const inputClass = 'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

export default function LoremIpsumGeneratorTool() {
  const [paragraphs, setParagraphs] = useState(3);
  const [sentencesPerParagraph, setSentencesPerParagraph] = useState(5);
  const [startWithClassic, setStartWithClassic] = useState(true);
  const [output, setOutput] = useState(() => generateLoremIpsum({ paragraphs: 3, sentencesPerParagraph: 5, startWithClassic: true }));
  const { downloadAsText } = useDownload();

  const regenerate = useCallback(() => {
    setOutput(generateLoremIpsum({ paragraphs: Number(paragraphs) || 1, sentencesPerParagraph: Number(sentencesPerParagraph) || 1, startWithClassic }));
  }, [paragraphs, sentencesPerParagraph, startWithClassic]);

  const wordCount = useMemo(() => output.trim().split(/\s+/).filter(Boolean).length, [output]);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="li-paragraphs">Paragraphs</label>
          <input id="li-paragraphs" type="number" min="1" max="20" value={paragraphs} onChange={(e) => setParagraphs(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="li-sentences">Sentences per paragraph</label>
          <input id="li-sentences" type="number" min="1" max="20" value={sentencesPerParagraph} onChange={(e) => setSentencesPerParagraph(e.target.value)} className={inputClass} />
        </div>
        <label className="flex items-center gap-2 pb-2.5 pt-5 text-sm text-ink/70 font-body">
          <input type="checkbox" checked={startWithClassic} onChange={(e) => setStartWithClassic(e.target.checked)} className="h-4 w-4 accent-accent" />
          Start with classic opening
        </label>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={regenerate}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
        >
          Generate
        </button>
      </div>

      <ResultPanel
        title={`Generated text (${wordCount} words)`}
        actions={
          <>
            <CopyButton text={output} />
            <DownloadButton onDownload={() => downloadAsText(output, 'lorem-ipsum.txt')} />
          </>
        }
      >
        <p className="whitespace-pre-wrap rounded-md bg-base p-3 text-sm text-ink/80">{output}</p>
      </ResultPanel>
    </div>
  );
}
