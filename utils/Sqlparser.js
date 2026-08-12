/**
 * sqlParser.js
 * Lightweight SQL structural parser.
 * Extracts: queryType, tables (FROM clause), joins (type + table + ON condition),
 * selectedColumns, whereClause, groupBy, orderBy, limit.
 *
 * Does NOT validate SQL — it pattern-matches on the formatted/uppercased string.
 */

/**
 * Remove SQL comments (-- line and /* block * /) before parsing.
 * @param {string} sql
 * @returns {string}
 */
function stripComments(sql) {
    return sql
        .replace(/--[^\n]*/g, ' ')
        .replace(/\/\*[\s\S]*?\*\//g, ' ');
}

/**
 * Extract the table name + optional alias from a fragment like "users u" or "users AS u".
 * Returns the base table name (no alias).
 * @param {string} fragment
 * @returns {string}
 */
function extractTableName(fragment) {
    const clean = fragment.trim().replace(/\s+/g, ' ');
    // Strip leading/trailing parens (subquery guard)
    if (clean.startsWith('(')) return '(subquery)';
    // "table AS alias" or "table alias"
    const asMatch = clean.match(/^(\S+)\s+(?:AS\s+)?(\S+)$/i);
    return asMatch ? asMatch[1] : clean.split(/\s+/)[0];
}

/**
 * Parse the FROM clause to get the primary table list (comma-separated).
 * @param {string} sql  — upper-cased, comment-stripped SQL
 * @returns {string[]}
 */
function parseFROMTables(sql) {
    // Match FROM ... until next major clause or end
    const fromMatch = sql.match(
        /\bFROM\s+([\s\S]+?)(?=\b(?:JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|WHERE|GROUP|ORDER|HAVING|LIMIT|OFFSET|UNION|;|$))/i
    );
    if (!fromMatch) return [];

    const fragment = fromMatch[1].trim();
    // Multiple tables: "FROM a, b, c"
    return fragment
        .split(',')
        .map(t => extractTableName(t.trim()))
        .filter(Boolean);
}

/**
 * Parse all JOIN clauses.
 * @param {string} sql
 * @returns {{ type: string, table: string, on: string|null }[]}
 */
function parseJoins(sql) {
    const joins = [];
    // Match: [LEFT|RIGHT|INNER|FULL|CROSS]? JOIN <table> [AS alias]? [ON <condition>]?
    const joinRe = /\b((?:LEFT|RIGHT|INNER|FULL\s+OUTER|FULL|CROSS)\s+)?JOIN\s+(\S+)(?:\s+(?:AS\s+)?\S+)?\s*(?:ON\s+([\s\S]+?))?(?=\b(?:LEFT|RIGHT|INNER|FULL|CROSS|JOIN|WHERE|GROUP|ORDER|HAVING|LIMIT|OFFSET|UNION|;|$))/gi;
    let m;
    while ((m = joinRe.exec(sql)) !== null) {
        const typePrefix = (m[1] || '').trim().replace(/\s+/g, ' ');
        const type = typePrefix ? `${typePrefix} JOIN` : 'JOIN';
        const table = extractTableName(m[2]);
        const on = m[3] ? m[3].trim().replace(/\s+/g, ' ') : null;
        joins.push({ type: type.toUpperCase(), table, on });
    }
    return joins;
}

/**
 * Extract the SELECT column list.
 * @param {string} sql
 * @returns {string[]}
 */
function parseSelectColumns(sql) {
    const selectMatch = sql.match(/\bSELECT\s+([\s\S]+?)\s+FROM\b/i);
    if (!selectMatch) return [];

    const raw = selectMatch[1].trim();
    if (raw === '*' || raw === 'DISTINCT *') return ['*'];

    // Split on commas but not inside parens (for COUNT(*), etc.)
    const cols = [];
    let depth = 0;
    let current = '';
    for (const ch of raw) {
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        else if (ch === ',' && depth === 0) {
            cols.push(current.trim());
            current = '';
            continue;
        }
        current += ch;
    }
    if (current.trim()) cols.push(current.trim());
    return cols.slice(0, 10); // cap for display
}

/**
 * Detect the primary query type.
 * @param {string} sql
 * @returns {'SELECT'|'INSERT'|'UPDATE'|'DELETE'|'CREATE'|'ALTER'|'DROP'|'WITH'|'UNKNOWN'}
 */
function detectQueryType(sql) {
    const first = sql.trim().match(/^\s*(\w+)/);
    if (!first) return 'UNKNOWN';
    const kw = first[1].toUpperCase();
    return ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER', 'DROP', 'WITH'].includes(kw)
        ? kw
        : 'UNKNOWN';
}

/**
 * Main export — parse a SQL string into its structural parts.
 *
 * @param {string} sql
 * @returns {{
 *   queryType: string,
 *   tables: string[],
 *   joins: { type: string, table: string, on: string|null }[],
 *   columns: string[],
 *   hasWhere: boolean,
 *   hasGroupBy: boolean,
 *   hasOrderBy: boolean,
 *   hasLimit: boolean,
 * }}
 */
export function parseSqlQuery(sql) {
    const clean = stripComments(sql);

    return {
        queryType: detectQueryType(clean),
        tables: parseFROMTables(clean),
        joins: parseJoins(clean),
        columns: parseSelectColumns(clean),
        hasWhere: /\bWHERE\b/i.test(clean),
        hasGroupBy: /\bGROUP\s+BY\b/i.test(clean),
        hasOrderBy: /\bORDER\s+BY\b/i.test(clean),
        hasLimit: /\bLIMIT\b/i.test(clean),
    };
}