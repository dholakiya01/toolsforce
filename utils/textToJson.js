// Infers a JS-native value from a raw text fragment: "true"/"false" -> boolean,
// "null"/"none" -> null, numeric strings -> number, everything else -> string.
export function inferValue(raw) {
    const trimmed = raw.trim();
    if (trimmed === '') return '';
    if (/^(true|false)$/i.test(trimmed)) return trimmed.toLowerCase() === 'true';
    if (/^(null|none)$/i.test(trimmed)) return null;
    if (/^-?\d+$/.test(trimmed)) return parseInt(trimmed, 10);
    if (/^-?\d*\.\d+$/.test(trimmed)) return parseFloat(trimmed);
    if (/^-?\d+(\.\d+)?e[-+]?\d+$/i.test(trimmed)) return parseFloat(trimmed);
    return trimmed;
}

// Parses "key: value" (or "key = value") lines into an object. Blank lines
// separate multiple records, producing an array when there's more than one.
export function parseTextToJson(text, options = {}) {
    const { separator = ':', inferTypes = true, splitArrays = false } = options;

    const blocks = text
        .split(/\n\s*\n/)
        .map((b) => b.trim())
        .filter(Boolean);

    const parseBlock = (block) => {
        const obj = {};
        block.split('\n').forEach((line) => {
            if (!line.trim()) return;
            const idx = line.indexOf(separator);
            if (idx === -1) return;

            const key = line.slice(0, idx).trim();
            const valueRaw = line.slice(idx + separator.length).trim();
            if (!key) return;

            if (splitArrays && valueRaw.includes(',')) {
                obj[key] = valueRaw.split(',').map((v) => (inferTypes ? inferValue(v) : v.trim()));
            } else {
                obj[key] = inferTypes ? inferValue(valueRaw) : valueRaw;
            }
        });
        return obj;
    };

    const results = blocks.map(parseBlock);
    return results.length <= 1 ? results[0] || {} : results;
}