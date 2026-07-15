/**
 * Recursively flattens an object into a single-level object with dot-notated keys.
 * Arrays and Date objects are handled and stringified accordingly.
 */
export function flattenObject(obj, prefix = '') {
    if (obj === null || obj === undefined) return {};
    const result = {};

    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const propName = prefix ? `${prefix}.${key}` : key;
            const val = obj[key];

            if (val instanceof Date) {
                result[propName] = val.toISOString();
            } else if (val !== null && typeof val === 'object') {
                if (Array.isArray(val)) {
                    result[propName] = JSON.stringify(val);
                } else {
                    Object.assign(result, flattenObject(val, propName));
                }
            } else {
                result[propName] = val;
            }
        }
    }
    return result;
}

/**
 * Fallback to stringify only nested object/array values, keeping top-level keys flat.
 */
export function stringifyNested(obj) {
    if (obj === null || obj === undefined) return {};
    const result = {};
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const val = obj[key];
            if (val !== null && typeof val === 'object') {
                result[key] = JSON.stringify(val);
            } else {
                result[key] = val;
            }
        }
    }
    return result;
}

/**
 * Normalizes any parsed JSON into an array of objects representing table rows.
 */
export function normalizeJsonToRows(parsedJson, options = {}) {
    const { flatten = true, objectMode = 'row', arrayPath = '' } = options;

    let data = parsedJson;

    // Resolve specific nested array path if provided
    if (arrayPath && typeof data === 'object' && data !== null) {
        const keys = arrayPath.split('.');
        let current = data;
        for (const k of keys) {
            if (current && typeof current === 'object' && k in current) {
                current = current[k];
            } else {
                current = null;
                break;
            }
        }
        if (Array.isArray(current)) {
            data = current;
        }
    }

    if (Array.isArray(data)) {
        return data.map((item) => {
            if (item !== null && typeof item === 'object') {
                return flatten ? flattenObject(item) : stringifyNested(item);
            } else {
                return { Value: item };
            }
        });
    } else if (typeof data === 'object' && data !== null) {
        if (objectMode === 'keyvalue') {
            const flat = flatten ? flattenObject(data) : stringifyNested(data);
            return Object.entries(flat).map(([key, val]) => ({
                Key: key,
                Value: typeof val === 'object' && val !== null ? JSON.stringify(val) : val,
            }));
        } else {
            const row = flatten ? flattenObject(data) : stringifyNested(data);
            return [row];
        }
    } else {
        // Primitive
        return [{ Value: data }];
    }
}

/**
 * Traverses a JSON object to find properties containing arrays.
 */
export function findArrayPaths(obj, prefix = '') {
    if (obj === null || typeof obj !== 'object') return [];
    let paths = [];
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const currentPath = prefix ? `${prefix}.${key}` : key;
            const val = obj[key];
            if (Array.isArray(val)) {
                paths.push(currentPath);
            } else if (val !== null && typeof val === 'object') {
                if (prefix.split('.').length < 3) {
                    paths = paths.concat(findArrayPaths(val, currentPath));
                }
            }
        }
    }
    return paths;
}
