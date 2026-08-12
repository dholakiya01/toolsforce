// utils/cronUtils.js
// Pure utility functions for the Cron Scheduler tool.
// No React, no side-effects — safe to import anywhere.

// ─── Constants ───────────────────────────────────────────────────────────────

export const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

export const DAYS = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

export const SHORT_MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const PRESETS = [
    { label: "Every minute", expr: "* * * * *", icon: "⚡" },
    { label: "Every hour", expr: "0 * * * *", icon: "🕐" },
    { label: "Every day at midnight", expr: "0 0 * * *", icon: "🌙" },
    { label: "Every day at noon", expr: "0 12 * * *", icon: "☀️" },
    { label: "Every Monday 9 AM", expr: "0 9 * * 1", icon: "📅" },
    { label: "Weekdays at 8 AM", expr: "0 8 * * 1-5", icon: "💼" },
    { label: "Weekends at 10 AM", expr: "0 10 * * 6,0", icon: "🏖️" },
    { label: "1st of every month", expr: "0 0 1 * *", icon: "📆" },
    { label: "Every 15 minutes", expr: "*/15 * * * *", icon: "🔄" },
    { label: "Every Sunday midnight", expr: "0 0 * * 0", icon: "🗓️" },
];

export const FIELD_CONFIGS = [
    {
        key: "min",
        label: "Minute",
        description: "Which minute(s) within an hour",
        min: 0,
        max: 59,
        stepAllowed: true,
        names: null,
    },
    {
        key: "hour",
        label: "Hour",
        description: "Which hour(s) of the day (0 = midnight, 12 = noon)",
        min: 0,
        max: 23,
        stepAllowed: true,
        names: null,
    },
    {
        key: "dom",
        label: "Day of Month",
        description: "Which day(s) of the month (1–31)",
        min: 1,
        max: 31,
        stepAllowed: true,
        names: null,
    },
    {
        key: "month",
        label: "Month",
        description: "Which month(s) of the year",
        min: 1,
        max: 12,
        stepAllowed: false,
        names: MONTHS,
    },
    {
        key: "dow",
        label: "Day of Week",
        description: "Which day(s) of the week (0 = Sunday)",
        min: 0,
        max: 6,
        stepAllowed: false,
        names: DAYS,
    },
];

export const FIELD_RANGES = [
    { name: "Minute", min: 0, max: 59 },
    { name: "Hour", min: 0, max: 23 },
    { name: "Day of month", min: 1, max: 31 },
    { name: "Month", min: 1, max: 12 },
    { name: "Day of week", min: 0, max: 7 },
];

// ─── Formatting ──────────────────────────────────────────────────────────────

/** Zero-pads a number to 2 digits. */
export const pad = (n) => String(n).padStart(2, "0");

/** Returns ordinal suffix string, e.g. 1 → "1st", 13 → "13th". */
export const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

/** Formats a Date object as a human-readable run time string. */
export const formatRunDate = (date) =>
    date.toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });

/** Formats an hour number (0–23) as "9:00 AM" style. */
export const formatHour = (hh) => {
    const ampm = hh < 12 ? "AM" : "PM";
    const disp = hh % 12 === 0 ? 12 : hh % 12;
    return `${disp}:00 ${ampm}`;
};

// ─── Field Parsing ────────────────────────────────────────────────────────────

/**
 * Converts a single cron field value into a human-readable phrase.
 * Returns null when the value is "*" (meaning "every").
 *
 * @param {string} val   - Raw field string e.g. "*5", "1-5", "0,6"
 * @param {"minute"|"hour"|"dom"|"month"|"dow"} type
 * @returns {string|null}
 */
export function parseField(val, type) {
    if (val === "*") return null;

    if (type === "minute") {
        if (val.startsWith("*/")) return `every ${val.slice(2)} minutes`;
        if (val.includes(",")) return `at minutes ${val}`;
        if (val.includes("-")) {
            const [a, b] = val.split("-");
            return `from minute ${a} to ${b}`;
        }
        return `at minute ${val}`;
    }

    if (type === "hour") {
        if (val.startsWith("*/")) return `every ${val.slice(2)} hours`;
        if (val.includes(",")) {
            return val.split(",").map((h) => formatHour(parseInt(h))).join(", ");
        }
        if (val.includes("-")) {
            const [a, b] = val.split("-");
            return `from ${a}:00 to ${b}:00`;
        }
        return formatHour(parseInt(val));
    }

    if (type === "dom") {
        if (val.startsWith("*/")) return `every ${val.slice(2)} days`;
        if (val.includes(","))
            return `on the ${val.split(",").map((d) => ordinal(parseInt(d))).join(", ")} of the month`;
        if (val.includes("-")) {
            const [a, b] = val.split("-");
            return `from day ${a} to ${b}`;
        }
        return `on the ${ordinal(parseInt(val))}`;
    }

    if (type === "month") {
        if (val.startsWith("*/")) return `every ${val.slice(2)} months`;
        if (val.includes(","))
            return `in ${val.split(",").map((m) => SHORT_MONTHS[parseInt(m) - 1]).join(", ")}`;
        if (val.includes("-")) {
            const [a, b] = val.split("-");
            return `from ${SHORT_MONTHS[parseInt(a) - 1]} to ${SHORT_MONTHS[parseInt(b) - 1]}`;
        }
        return `in ${MONTHS[parseInt(val) - 1]}`;
    }

    if (type === "dow") {
        const dayName = (d) => SHORT_DAYS[parseInt(d) % 7];
        if (val.includes(",")) return `on ${val.split(",").map(dayName).join(", ")}`;
        if (val.includes("-")) {
            const [a, b] = val.split("-");
            return `from ${dayName(a)} to ${dayName(b)}`;
        }
        return `on ${DAYS[parseInt(val) % 7]}s`;
    }

    return val;
}

// ─── English Translation ──────────────────────────────────────────────────────

/**
 * Converts a full 5-field cron expression into a plain-English sentence.
 *
 * @param {string} expr - e.g. "0 9 * * 1-5"
 * @returns {string}
 */
export function cronToEnglish(expr) {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) return "Invalid expression — needs exactly 5 fields.";

    const [min, hour, dom, month, dow] = parts;

    if (expr.trim() === "* * * * *") return "Runs every minute, all day, every day.";

    const minuteText = parseField(min, "minute");
    const hourText = parseField(hour, "hour");
    const domText = parseField(dom, "dom");
    const monthText = parseField(month, "month");
    const dowText = parseField(dow, "dow");

    let sentence = "Runs ";

    // Time segment
    if (min.startsWith("*/") && hour === "*") {
        sentence += minuteText;
    } else if (hour === "*" && min === "*") {
        sentence += "every minute";
    } else if (hour === "*") {
        sentence += `${minuteText} past every hour`;
    } else if (min === "*") {
        sentence += `every minute during ${hourText}`;
    } else {
        const hh = parseInt(hour);
        const mm = parseInt(min);
        if (!isNaN(hh) && !isNaN(mm)) {
            const ampm = hh < 12 ? "AM" : "PM";
            const disp = hh % 12 === 0 ? 12 : hh % 12;
            sentence += `at ${disp}:${pad(mm)} ${ampm}`;
        } else {
            sentence += `${minuteText ?? ""} ${hourText ?? ""}`.trim();
        }
    }

    if (dowText) sentence += ` ${dowText}`;
    if (domText && dow === "*") sentence += ` ${domText}`;
    if (monthText) sentence += ` ${monthText}`;

    if (!domText && !dowText && !monthText) sentence += ", every day";
    if (!monthText && (domText || dowText)) sentence += ", every month";

    return sentence + ".";
}

// ─── Validation ───────────────────────────────────────────────────────────────

/**
 * Validates a 5-field cron expression.
 *
 * @param {string} expr
 * @returns {string|null} Error message, or null if valid.
 */
export function validateCron(expr) {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) return "Must have exactly 5 fields separated by spaces.";

    for (let i = 0; i < 5; i++) {
        const p = parts[i];
        const { name, min, max } = FIELD_RANGES[i];
        if (p === "*") continue;

        if (/^\*\/\d+$/.test(p)) {
            const step = parseInt(p.slice(2));
            if (step < 1) return `${name}: step value must be ≥ 1.`;
            continue;
        }

        for (const v of p.split(",")) {
            if (v.includes("-")) {
                const [a, b] = v.split("-").map(Number);
                if (isNaN(a) || isNaN(b) || a < min || b > max || a > b)
                    return `${name}: range "${v}" is out of bounds (${min}–${max}).`;
            } else {
                const n = Number(v);
                if (isNaN(n) || n < min || n > max)
                    return `${name}: "${v}" is out of range (${min}–${max}).`;
            }
        }
    }
    return null;
}

// ─── Next Run Calculator ──────────────────────────────────────────────────────

/**
 * Checks if a numeric value matches a cron field pattern.
 *
 * @param {number} val
 * @param {string} field
 * @returns {boolean}
 */
export function matchField(val, field) {
    if (field === "*") return true;
    if (field.startsWith("*/")) return val % parseInt(field.slice(2)) === 0;
    return field.split(",").some((p) => {
        if (p.includes("-")) {
            const [a, b] = p.split("-").map(Number);
            return val >= a && val <= b;
        }
        return parseInt(p) === val || (val === 0 && parseInt(p) === 7);
    });
}

/**
 * Returns the next N scheduled run times for a cron expression.
 *
 * @param {string} expr
 * @param {number} count
 * @returns {Date[]}
 */
export function getNextRuns(expr, count = 6) {
    if (validateCron(expr)) return [];

    const [minF, hourF, domF, monthF, dowF] = expr.trim().split(/\s+/);
    const results = [];
    const d = new Date();
    d.setSeconds(0, 0);
    d.setMinutes(d.getMinutes() + 1);

    let iterations = 0;
    while (results.length < count && iterations < 100_000) {
        iterations++;
        if (
            matchField(d.getMonth() + 1, monthF) &&
            matchField(d.getDate(), domF) &&
            matchField(d.getDay(), dowF) &&
            matchField(d.getHours(), hourF) &&
            matchField(d.getMinutes(), minF)
        ) {
            results.push(new Date(d));
        }
        d.setMinutes(d.getMinutes() + 1);
    }
    return results;
}

// ─── Export Builder ───────────────────────────────────────────────────────────

/**
 * Builds a plain-text export string summarising the cron schedule.
 *
 * @param {string} expr
 * @param {string} englishDesc
 * @param {Date[]} nextRuns
 * @returns {string}
 */
export function buildExportText(expr, englishDesc, nextRuns) {
    const lines = [
        "Cron Expression",
        "═══════════════",
        expr,
        "",
        "Plain English",
        "═════════════",
        englishDesc,
        "",
        "Next Scheduled Runs",
        "═══════════════════",
        ...nextRuns.map((d, i) => `${i + 1}. ${formatRunDate(d)}`),
        "",
        `Generated by ToolsForce — ${new Date().toLocaleString()}`,
    ];
    return lines.join("\n");
}

/**
 * Derives the initial mode string from a raw field value.
 * Used by FieldBuilder to initialise local state.
 *
 * @param {string} value
 * @returns {"every"|"step"|"range"|"specific"}
 */
export function inferMode(value) {
    if (value === "*") return "every";
    if (value.startsWith("*/")) return "step";
    if (value.includes(",")) return "specific";
    if (value.includes("-")) return "range";
    return "specific";
}

/**
 * Parses a raw field value into the four sub-state pieces FieldBuilder needs.
 *
 * @param {string} value
 * @param {number} min
 * @param {number} max
 * @returns {{ mode, stepVal, rangeA, rangeB, specific }}
 */
export function parseFieldState(value, min, max) {
    const mode = inferMode(value);
    return {
        mode,
        stepVal: mode === "step" ? value.slice(2) : "1",
        rangeA: mode === "range" ? value.split("-")[0] : String(min),
        rangeB: mode === "range" ? value.split("-")[1] : String(max),
        specific: mode === "specific" ? value.split(",").map(Number) : [min],
    };
}