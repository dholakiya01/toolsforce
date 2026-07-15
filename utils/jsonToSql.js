const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;

function inferSqlType(value) {
    if (value === null || value === undefined) return 'VARCHAR(255)';
    if (Array.isArray(value) || typeof value === 'object') return 'JSON';

    switch (typeof value) {
        case 'string':
            return ISO_DATE_RE.test(value) ? 'DATETIME' : 'VARCHAR(255)';
        case 'number':
            return Number.isInteger(value) ? 'INT' : 'DECIMAL(10,2)';
        case 'boolean':
            return 'BOOLEAN';
        default:
            return 'VARCHAR(255)';
    }
}

export function jsonToSqlTable(json, tableName = 'my_table') {
    const row = Array.isArray(json) ? json[0] : json;
    if (typeof row !== 'object' || row === null) {
        return '-- Root JSON must be an object (or array of objects) to generate a table.';
    }

    const columns = Object.entries(row)
        .filter(([key]) => key.toLowerCase() !== 'id')
        .map(([key, value]) => `  ${key} ${inferSqlType(value)}`);

    return `CREATE TABLE ${tableName} (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n${columns.join(',\n')}\n);`;
}