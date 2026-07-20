export function analyzeText(text) {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[^.!?]+[.!?]+|\S+$/g) || []).filter(Boolean).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    const lines = text ? text.split('\n').length : 0;

    return {
        words: words.length,
        charsWithSpaces,
        charsNoSpaces,
        sentences,
        paragraphs,
        lines,
        readingTime: formatMinutes(words.length / 200),
        speakingTime: formatMinutes(words.length / 130),
    };
}

function formatMinutes(mins) {
    if (mins < 1) return '< 1 min';
    const rounded = Math.round(mins);
    return `${rounded} min${rounded === 1 ? '' : 's'}`;
}

export function toTitleCase(str) {
    return str.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
}

export function toSentenceCase(str) {
    const lower = str.toLowerCase();
    return lower.replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
}

export function toCamelCase(str) {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase());
}

export function toSnakeCase(str) {
    return str
        .trim()
        .replace(/([a-z])([A-Z])/g, '$1_$2')
        .replace(/[\s-]+/g, '_')
        .toLowerCase();
}

export function toKebabCase(str) {
    return str
        .trim()
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/[\s_]+/g, '-')
        .toLowerCase();
}

export function toAlternatingCase(str) {
    return str
        .split('')
        .map((ch, i) => (i % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
}

const LOREM_WORDS = [
    'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
    'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
    'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
    'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
    'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat',
    'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum',
];

function randomWord() {
    return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
}

function generateSentence(minWords = 6, maxWords = 14) {
    const count = minWords + Math.floor(Math.random() * (maxWords - minWords));
    const words = Array.from({ length: count }, randomWord);
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    return `${words.join(' ')}.`;
}

export function generateLoremIpsum({ paragraphs = 3, sentencesPerParagraph = 5, startWithClassic = true } = {}) {
    const paras = [];
    for (let p = 0; p < paragraphs; p += 1) {
        const sentences = [];
        if (p === 0 && startWithClassic) {
            sentences.push('Lorem ipsum dolor sit amet, consectetur adipiscing elit.');
        }
        const remaining = sentencesPerParagraph - sentences.length;
        for (let s = 0; s < remaining; s += 1) sentences.push(generateSentence());
        paras.push(sentences.join(' '));
    }
    return paras.join('\n\n');
}

export function reverseCharacters(text) {
    return text.split('').reverse().join('');
}

export function reverseWords(text) {
    return text.split(/\s+/).filter(Boolean).reverse().join(' ');
}

export function reverseLines(text) {
    return text.split('\n').reverse().join('\n');
}

export function removeDuplicateLines(text, { caseInsensitive = false, trimLines = true } = {}) {
    const lines = text.split('\n');
    const seen = new Set();
    const result = [];

    lines.forEach((line) => {
        const cleaned = trimLines ? line.trim() : line;
        const key = caseInsensitive ? cleaned.toLowerCase() : cleaned;
        if (!seen.has(key)) {
            seen.add(key);
            result.push(cleaned);
        }
    });

    return result.join('\n');
}

export function findAndReplace(text, find, replace, { useRegex = false, caseSensitive = true, replaceAll = true } = {}) {
    if (!find) return { result: text, count: 0, error: null };

    let pattern;
    try {
        const source = useRegex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const flags = (caseSensitive ? '' : 'i') + (replaceAll ? 'g' : '');
        pattern = new RegExp(source, flags);
    } catch {
        return { result: text, count: 0, error: 'Invalid regular expression' };
    }

    let count = 0;
    const result = text.replace(pattern, (match) => {
        count += 1;
        return replace;
    });

    return { result, count, error: null };
}
