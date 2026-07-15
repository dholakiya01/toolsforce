const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;

function safeKey(key) {
    return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : `"${key}"`;
}

function inferMongoType(value, depth) {
    if (value === null || value === undefined) return 'Schema.Types.Mixed';

    if (Array.isArray(value)) {
        if (!value.length) return '[Schema.Types.Mixed]';
        return `[${inferMongoType(value[0], depth)}]`;
    }

    switch (typeof value) {
        case 'string':
            return ISO_DATE_RE.test(value) ? 'Date' : 'String';
        case 'number':
            return 'Number';
        case 'boolean':
            return 'Boolean';
        case 'object':
            return buildSchemaObject(value, depth);
        default:
            return 'Schema.Types.Mixed';
    }
}

function buildSchemaObject(obj, depth) {
    const pad = '  '.repeat(depth);
    const childPad = '  '.repeat(depth + 1);
    const fields = Object.entries(obj).map(
        ([key, value]) => `${childPad}${safeKey(key)}: ${inferMongoType(value, depth + 1)}`
    );
    return `{\n${fields.join(',\n')}\n${pad}}`;
}

export function jsonToMongooseSchema(json, modelName = 'Model') {
    const row = Array.isArray(json) ? json[0] : json;
    if (typeof row !== 'object' || row === null) {
        return '// Root JSON must be an object (or array of objects) to generate a schema.';
    }

    const body = buildSchemaObject(row, 1);
    return [
        "const mongoose = require('mongoose');",
        'const { Schema } = mongoose;',
        '',
        `const ${modelName}Schema = new Schema(${body}, { timestamps: true });`,
        '',
        `module.exports = mongoose.model('${modelName}', ${modelName}Schema);`,
    ].join('\n');
}