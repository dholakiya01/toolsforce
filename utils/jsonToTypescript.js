function toPascalCase(str) {
    return String(str)
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
        .replace(/^(.)/, (c) => c.toUpperCase());
}

function safeKey(key) {
    return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : `"${key}"`;
}

function inferType(value, keyName, interfaces) {
    if (value === null) return 'null';

    if (Array.isArray(value)) {
        if (!value.length) return 'any[]';
        const elementTypes = [...new Set(value.map((v) => inferType(v, keyName, interfaces)))];
        return `${elementTypes.length === 1 ? elementTypes[0] : `(${elementTypes.join(' | ')})`}[]`;
    }

    switch (typeof value) {
        case 'string':
            return 'string';
        case 'number':
            return 'number';
        case 'boolean':
            return 'boolean';
        case 'object': {
            const typeName = toPascalCase(keyName || 'Item');
            buildInterface(value, typeName, interfaces);
            return typeName;
        }
        default:
            return 'any';
    }
}

function buildInterface(obj, name, interfaces) {
    if (interfaces.has(name)) return;
    const fields = Object.entries(obj).map(([key, value]) => `  ${safeKey(key)}: ${inferType(value, key, interfaces)};`);
    interfaces.set(name, `interface ${name} {\n${fields.join('\n')}\n}`);
}

export function jsonToTypeScript(json, rootName = 'RootObject') {
    const interfaces = new Map();
    const name = toPascalCase(rootName || 'RootObject');

    if (Array.isArray(json)) {
        if (!json.length) return `type ${name} = any[];`;
        const elementType = inferType(json[0], name, interfaces);
        return `${Array.from(interfaces.values()).join('\n\n')}\n\ntype ${name} = ${elementType}[];`.trim();
    }

    if (json !== null && typeof json === 'object') {
        buildInterface(json, name, interfaces);
        return Array.from(interfaces.values()).join('\n\n');
    }

    return `type ${name} = ${typeof json};`;
}