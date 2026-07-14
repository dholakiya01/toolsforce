// Parses an uploaded .xlsx/.xls/.csv file into plain row objects, entirely
// client-side. Uses the 'xlsx' (SheetJS) library, dynamically imported so it
// never touches the server bundle.
export async function parseSpreadsheetFile(file) {
    const XLSX = await import('xlsx');
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' });

    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    return { sheetName, sheetNames: workbook.SheetNames, rows };
}

// Given parsed rows, returns the full column list plus the subset that look
// numeric (so the UI can default Y-axis pickers to sensible columns).
export function detectColumns(rows) {
    if (!rows.length) return { columns: [], numericColumns: [] };

    const columns = Object.keys(rows[0]);
    const numericColumns = columns.filter((col) => {
        const values = rows.map((row) => row[col]).filter((v) => v !== '' && v !== null && v !== undefined);
        if (!values.length) return false;
        return values.every((v) => !Number.isNaN(Number(v)));
    });

    return { columns, numericColumns };
}