'use client';

import { useState, useMemo, useEffect } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import ResetButton from '@/components/tool/ResetButton';
import ResultPanel from '@/components/tool/ResultPanel';
import { normalizeJsonToRows, findArrayPaths } from '@/utils/jsonToExcel';

const CHUNK_SIZE = 1024 * 1024; // 64KB
const SAMPLE_ARRAY = JSON.stringify([
  {
    "id": 1,
    "name": "Leanne Graham",
    "username": "Bret",
    "email": "Sincere@april.biz",
    "address": {
      "street": "Kulas Light",
      "suite": "Apt. 556",
      "city": "Gwenborough",
      "zipcode": "92998-3874"
    },
    "phone": "1-770-736-8031 x56442",
    "website": "hildegard.org",
    "company": {
      "name": "Romaguera-Crona",
      "catchPhrase": "Multi-layered client-server neural-net"
    }
  },
  {
    "id": 2,
    "name": "Ervin Howell",
    "username": "Antonette",
    "email": "Shanna@melissa.tv",
    "address": {
      "street": "Victor Plains",
      "suite": "Suite 879",
      "city": "Wisokyburgh",
      "zipcode": "90566-7771"
    },
    "phone": "010-692-6593 x09125",
    "website": "anastasia.net",
    "company": {
      "name": "Deckow-Crist",
      "catchPhrase": "Proactive didactic contingency"
    }
  }
], null, 2);

const SAMPLE_NESTED = JSON.stringify({
  "status": "success",
  "meta": {
    "count": 3,
    "page": 1
  },
  "results": [
    {
      "sku": "PROD-A",
      "name": "Premium Keyboard",
      "price": 129.99,
      "inventory": { "inStock": 45, "warehouse": "East" }
    },
    {
      "sku": "PROD-B",
      "name": "Wireless Mouse",
      "price": 79.99,
      "inventory": { "inStock": 12, "warehouse": "West" }
    },
    {
      "sku": "PROD-C",
      "name": "USB-C Hub",
      "price": 34.50,
      "inventory": { "inStock": 0, "warehouse": "East" }
    }
  ]
}, null, 2);

export default function JsonToExcelTool() {
  const [input, setInput] = useState(SAMPLE_ARRAY);
  const [filename, setFilename] = useState('data');
  const [sheetName, setSheetName] = useState('Sheet1');
  const [flatten, setFlatten] = useState(true);
  const [objectMode, setObjectMode] = useState('row');
  const [arrayPath, setArrayPath] = useState('');
  const [fileError, setFileError] = useState(null);
  const [loading, setloading] = useState(false);

  // Compute array paths whenever raw input changes
  const computedPaths = useMemo(() => {
    if (!input.trim()) return [];
    try {
      const parsed = JSON.parse(input);
      return findArrayPaths(parsed);
    } catch {
      return [];
    }
  }, [input]);

  // Adjust chosen array path if it's no longer present
  useEffect(() => {
    if (computedPaths.length > 0) {
      if (!computedPaths.includes(arrayPath)) {
        setArrayPath(computedPaths[0]);
      }
    } else {
      setArrayPath('');
    }
  }, [computedPaths, arrayPath]);

  // Main JSON processing pipeline
  const { normalizedRows, error, isRootObject } = useMemo(() => {
    setFileError(null);
    if (!input.trim()) {
      return { normalizedRows: [], error: null, isRootObject: false };
    }

    try {
      const parsed = JSON.parse(input);
      const isObj = typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);

      const rows = normalizeJsonToRows(parsed, {
        flatten,
        objectMode,
        arrayPath: computedPaths.includes(arrayPath) ? arrayPath : ''
      });

      return {
        normalizedRows: rows,
        error: null,
        isRootObject: isObj
      };
    } catch (err) {
      return {
        normalizedRows: [],
        error: err.message,
        isRootObject: false
      };
    }
  }, [input, flatten, objectMode, arrayPath, computedPaths]);

  // Determine unique column list from rows
  const columns = useMemo(() => {
    if (!normalizedRows || normalizedRows.length === 0) return [];
    const keys = new Set();
    const limit = Math.min(normalizedRows.length, 50);
    for (let i = 0; i < limit; i++) {
      if (normalizedRows[i]) {
        Object.keys(normalizedRows[i]).forEach((k) => keys.add(k));
      }
    }
    return Array.from(keys);
  }, [normalizedRows]);

  const readFileInChunks = async (file) => {
    let offset = 0;
    let fullText = '';
    while (offset < file.size) {
      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const text = await chunk.text();
      fullText += text;
      offset += CHUNK_SIZE;
      console.log(
        `Progress: ${Math.round((offset / file.size) * 100)}%`
      );
    }

    return fullText;
  };

  const handleFileUpload = async (file) => {
    try {
      setloading(true);
      const text = await readFileInChunks(file);
      JSON.parse(text);
      setInput(text);
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
      setFilename(nameWithoutExt);
      setFileError(null);
      setloading(false);
    } catch (err) {
      setloading(false);
      setFileError(`Invalid JSON file: ${err.message}`);
    }
  };

  // const handleDownloadExcel = async () => {
  //   if (!normalizedRows.length) return;
  //   try {
  //     const XLSX = await import('xlsx');
  //     const worksheet = XLSX.utils.json_to_sheet(normalizedRows);
  //     const workbook = XLSX.utils.book_new();
  //     XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Sheet1');
  //     XLSX.writeFile(workbook, `${filename || 'data'}.xlsx`);
  //   } catch (err) {
  //     setFileError(`Excel export failed: ${err.message}`);
  //   }
  // };

  const handleDownloadExcel = async () => {
    if (!normalizedRows.length) return;
    try {
      const XLSX = await import('xlsx');
      const workbook = XLSX.utils.book_new();
      let worksheet = null;
      for (let i = 0; i < normalizedRows.length; i += CHUNK_SIZE) {
        const chunk = normalizedRows.slice(i, i + CHUNK_SIZE);
        if (i === 0) {
          // First chunk creates the worksheet
          worksheet = XLSX.utils.json_to_sheet(chunk);
        } else {
          // Add next chunk to existing worksheet
          XLSX.utils.sheet_add_json(worksheet, chunk, {
            skipHeader: true,
            origin: -1,
          });
        }
        // Give browser UI a chance to breathe
        await new Promise((resolve) => setTimeout(resolve, 0));

        console.log(
          `Processed ${Math.min(i + CHUNK_SIZE, normalizedRows.length)} / ${normalizedRows.length}`
        );
      }
      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        sheetName || 'Sheet1'
      );
      XLSX.writeFile(
        workbook,
        `${filename || 'data'}.xlsx`
      );
    } catch (err) {
      setFileError(`Excel export failed: ${err.message}`);
    }
  };

  const handleDownloadCsv = async () => {
    if (!normalizedRows.length) return;
    try {
      const XLSX = await import('xlsx');
      const worksheet = XLSX.utils.json_to_sheet(normalizedRows);
      const csv = XLSX.utils.sheet_to_csv(worksheet);

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename || 'data'}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setFileError(`CSV export failed: ${err.message}`);
    }
  };

  const handleReset = () => {
    setInput('');
    setFilename('data');
    setSheetName('Sheet1');
    setFlatten(true);
    setObjectMode('row');
    setArrayPath('');
    setFileError(null);
    setloading(false)
  };

  return (
    <div className="space-y-6">
      <div className="md:grid md:grid-cols-12 md:gap-6 space-y-6 md:space-y-0">

        {/* INPUT PANEL (Col: 7/12) */}
        <div className="md:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-ink font-body" htmlFor="json-input">
              JSON Input
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInput(SAMPLE_ARRAY)}
                className="text-xs bg-accent-light text-accent hover:bg-accent/15 px-2.5 py-1 rounded transition-colors font-body"
              >
                Sample Array
              </button>
              <button
                type="button"
                onClick={() => setInput(SAMPLE_NESTED)}
                className="text-xs bg-accent-light text-accent hover:bg-accent/15 px-2.5 py-1 rounded transition-colors font-body"
              >
                Sample Nested
              </button>
              <ResetButton onReset={handleReset} />
            </div>
          </div>

          <div className="relative">
            <textarea
              id="json-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              spellCheck={false}
              placeholder="Paste JSON array or object here..."
              className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {loading ? <><p className='text-center flex items-center'>Your file read Please Wait....</p></> : <DragDropZone
            onFile={handleFileUpload}
            accept=".json"
            hint="Drag and drop a .json file here"
          />}

          {(error || fileError) && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 font-body border border-red-150">
              {error ? `JSON Parsing Error: ${error}` : fileError}
            </div>
          )}
        </div>

        {/* OPTIONS PANEL (Col: 5/12) */}
        <div className="md:col-span-5 space-y-4">
          <div className="rounded-lg border border-line bg-surface p-4 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-ink/40">Configuration</h3>

            {/* Filename Option */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink font-body" htmlFor="opt-filename">
                Filename
              </label>
              <div className="flex items-center rounded-md border border-line bg-base px-3 py-1.5 focus-within:ring-2 focus-within:ring-accent">
                <input
                  id="opt-filename"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="w-full bg-transparent text-sm text-ink focus:outline-none"
                  placeholder="data"
                />
              </div>
            </div>

            {/* Sheet Name Option */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink font-body" htmlFor="opt-sheetname">
                Sheet Name
              </label>
              <input
                id="opt-sheetname"
                value={sheetName}
                onChange={(e) => setSheetName(e.target.value)}
                className="w-full rounded-md border border-line bg-base px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="Sheet1"
              />
            </div>

            <hr className="border-line" />

            {/* Flatten Option */}
            <div className="flex items-start gap-3 py-1">
              <input
                id="opt-flatten"
                type="checkbox"
                checked={flatten}
                onChange={(e) => setFlatten(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-line text-accent focus:ring-accent"
              />
              <div>
                <label htmlFor="opt-flatten" className="block text-xs font-semibold text-ink font-body cursor-pointer">
                  Flatten Nested Objects
                </label>
                <p className="text-[11px] text-ink/50 font-body">
                  Converts nested structures into dot-notation columns (e.g. user.name)
                </p>
              </div>
            </div>

            {/* Nested Array Target Option */}
            {isRootObject && computedPaths.length > 0 && (
              <div className="space-y-1 pt-2">
                <label className="block text-xs font-semibold text-ink font-body" htmlFor="opt-array-path">
                  Target Nested Array
                </label>
                <p className="text-[11px] text-ink/50 font-body mb-1">
                  We detected arrays in this object. Select one to convert its rows:
                </p>
                <select
                  id="opt-array-path"
                  value={arrayPath}
                  onChange={(e) => setArrayPath(e.target.value)}
                  className="w-full rounded-md border border-line bg-base px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">Entire Object (As single row)</option>
                  {computedPaths.map((path) => (
                    <option key={path} value={path}>
                      {path}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Object Mode Option */}
            {isRootObject && !arrayPath && (
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-ink font-body">
                  Single Object Layout
                </label>
                <div className="flex items-center gap-4 text-xs font-body">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="objectMode"
                      value="row"
                      checked={objectMode === 'row'}
                      onChange={() => setObjectMode('row')}
                      className="text-accent focus:ring-accent"
                    />
                    Single Row Table
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="objectMode"
                      value="keyvalue"
                      checked={objectMode === 'keyvalue'}
                      onChange={() => setObjectMode('keyvalue')}
                      className="text-accent focus:ring-accent"
                    />
                    2-Column Key/Value list
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RESULT & TABLE PREVIEW PANEL */}
      {normalizedRows.length > 0 && (
        <ResultPanel
          title="Preview & Export"
          actions={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadExcel}
                className="rounded-md bg-accent px-4 py-1.5 text-xs font-medium text-white hover:bg-accent-dark transition-colors font-body shadow-sm"
              >
                Download Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="rounded-md bg-base border border-line px-4 py-1.5 text-xs font-medium text-ink hover:bg-line transition-colors font-body shadow-sm"
              >
                Download CSV (.csv)
              </button>
            </div>
          }
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-ink/50 font-body">
              <span>
                Detected <strong>{normalizedRows.length}</strong> row{normalizedRows.length !== 1 ? 's' : ''} and{' '}
                <strong>{columns.length}</strong> column{columns.length !== 1 ? 's' : ''}.
              </span>
              {normalizedRows.length > 10 && (
                <span>Showing first 10 rows in preview.</span>
              )}
            </div>

            <div className="overflow-x-auto max-h-96 border border-line rounded-md">
              <table className="min-w-full divide-y divide-line text-left text-xs font-body">
                <thead className="bg-base sticky top-0">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col}
                        className="px-3 py-2 font-mono text-[11px] font-semibold text-ink/75 border-b border-line whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-surface divide-y divide-line">
                  {normalizedRows.slice(0, 10).map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-base/30 transition-colors">
                      {columns.map((col) => {
                        const cellVal = row[col];
                        let renderedVal = '';
                        if (cellVal !== null && cellVal !== undefined) {
                          renderedVal = typeof cellVal === 'boolean' ? String(cellVal) : String(cellVal);
                        }
                        return (
                          <td
                            key={col}
                            className="px-3 py-2 text-ink/80 border-r border-line last:border-r-0 max-w-[200px] truncate"
                            title={renderedVal}
                          >
                            {renderedVal}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}