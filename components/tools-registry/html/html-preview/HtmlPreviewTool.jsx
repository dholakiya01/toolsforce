'use client';
import { useState } from 'react';
import CopyButton from '@/components/tool/CopyButton';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useDownload } from '@/hooks/useDownload';

const DEFAULT_HTML = `<h1 style="font-family: sans-serif; color: #3448FF;">Hello, ToolsForce!</h1>
<p style="font-family: sans-serif;">Edit this HTML on the left and watch the preview update live.</p>`;

export default function HtmlPreviewTool() {
  const [html, setHtml] = useState(DEFAULT_HTML);
  const { downloadAsText } = useDownload();

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-ink font-body" htmlFor="html-input">
              HTML source
            </label>
            <div className="flex gap-2">
              <CopyButton text={html} label="Copy HTML" />
              <DownloadButton onDownload={() => downloadAsText(html, 'preview.html', 'text/html')} label="Download" />
            </div>
          </div>
          <textarea
            id="html-input"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            rows={16}
            spellCheck={false}
            className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <p className="text-sm font-medium text-ink mb-2 font-body">Live preview</p>
          <iframe
            title="HTML preview"
            sandbox="allow-scripts"
            srcDoc={html}
            className="h-[26.5rem] w-full rounded-md border border-line bg-white"
          />
        </div>
      </div>

      <div className="mt-4">
        <ResetButton onReset={() => setHtml(DEFAULT_HTML)} label="Reset to example" />
      </div>
    </div>
  );
}
