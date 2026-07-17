export const FOREGROUND_COLORS = [
    { name: 'Black', code: 30, hex: '#000000' },
    { name: 'Red', code: 31, hex: '#e5484d' },
    { name: 'Green', code: 32, hex: '#1e9e6b' },
    { name: 'Yellow', code: 33, hex: '#f5a623' },
    { name: 'Blue', code: 34, hex: '#3448ff' },
    { name: 'Magenta', code: 35, hex: '#9333ea' },
    { name: 'Cyan', code: 36, hex: '#0ea5e9' },
    { name: 'White', code: 37, hex: '#e5e5e5' },
    { name: 'Gray (Bright Black)', code: 90, hex: '#6b7280' },
    { name: 'Bright Red', code: 91, hex: '#ff6b6b' },
    { name: 'Bright Green', code: 92, hex: '#4ade80' },
    { name: 'Bright Yellow', code: 93, hex: '#fde047' },
    { name: 'Bright Blue', code: 94, hex: '#60a5fa' },
    { name: 'Bright Magenta', code: 95, hex: '#c084fc' },
    { name: 'Bright Cyan', code: 96, hex: '#67e8f9' },
    { name: 'Bright White', code: 97, hex: '#ffffff' },
];

export const BACKGROUND_COLORS = [
    { name: 'None', code: null, hex: null },
    { name: 'Black', code: 40, hex: '#000000' },
    { name: 'Red', code: 41, hex: '#e5484d' },
    { name: 'Green', code: 42, hex: '#1e9e6b' },
    { name: 'Yellow', code: 43, hex: '#f5a623' },
    { name: 'Blue', code: 44, hex: '#3448ff' },
    { name: 'Magenta', code: 45, hex: '#9333ea' },
    { name: 'Cyan', code: 46, hex: '#0ea5e9' },
    { name: 'White', code: 47, hex: '#e5e5e5' },
];

export const STYLES = [
    { key: 'bold', label: 'Bold', code: 1 },
    { key: 'dim', label: 'Dim', code: 2 },
    { key: 'italic', label: 'Italic', code: 3 },
    { key: 'underline', label: 'Underline', code: 4 },
    { key: 'strikethrough', label: 'Strike', code: 9 },
];

export function buildAnsiCode({ styleCodes = [], fgCode, bgCode }) {
    const parts = [...styleCodes];
    if (fgCode !== null && fgCode !== undefined) parts.push(fgCode);
    if (bgCode !== null && bgCode !== undefined) parts.push(bgCode);
    return parts.length ? parts.join(';') : '0';
}

// Builds the exact `console.log(\x1b[..m%s\x1b[0m, ...)` line developers
// paste into Node scripts — built with string concatenation (not a template
// literal) so the backtick/escape characters in the output stay literal.
export function lineToConsoleLog(line) {
    const styleCodes = STYLES.filter((s) => line.styles?.[s.key]).map((s) => s.code);
    const ansi = buildAnsiCode({ styleCodes, fgCode: line.fg, bgCode: line.bg });
    const escapedText = String(line.text ?? '').replace(/`/g, '\\`');
    return 'console.log(`\\x1b[' + ansi + 'm%s\\x1b[0m`, `' + escapedText + '`);';
}