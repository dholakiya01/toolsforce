// EMI = P × r × (1+r)^n / ((1+r)^n − 1), r = monthly rate
export function calculateEmi(principal, annualRatePct, months) {
    const P = Number(principal) || 0;
    const n = Number(months) || 0;
    const annualRate = Number(annualRatePct) || 0;

    if (!P || !n) return { emi: 0, totalPayment: 0, totalInterest: 0 };

    if (!annualRate) {
        const emi = P / n;
        return { emi, totalPayment: P, totalInterest: 0 };
    }

    const r = annualRate / 12 / 100;
    const factor = Math.pow(1 + r, n);
    const emi = (P * r * factor) / (factor - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - P;

    return { emi, totalPayment, totalInterest };
}

export function calculateAge(dobStr, asOfStr) {
    const dob = new Date(dobStr);
    const asOf = new Date(asOfStr || new Date().toISOString().split('T')[0]);
    if (Number.isNaN(dob.getTime()) || Number.isNaN(asOf.getTime()) || dob > asOf) return null;

    let years = asOf.getFullYear() - dob.getFullYear();
    let months = asOf.getMonth() - dob.getMonth();
    let days = asOf.getDate() - dob.getDate();

    if (days < 0) {
        months -= 1;
        const prevMonth = new Date(asOf.getFullYear(), asOf.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) {
        years -= 1;
        months += 12;
    }

    const nextBirthday = new Date(asOf.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBirthday < asOf) nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
    const daysToNextBirthday = Math.ceil((nextBirthday - asOf) / (1000 * 60 * 60 * 24));

    return { years, months, days, daysToNextBirthday };
}

export function countWorkingDays(startStr, endStr, holidayStrings = []) {
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return null;

    const holidays = new Set(holidayStrings.map((h) => h.trim()).filter(Boolean));

    let totalDays = 0;
    let workingDays = 0;
    const cursor = new Date(start);

    while (cursor <= end) {
        totalDays += 1;
        const dayOfWeek = cursor.getDay();
        const isoDate = cursor.toISOString().split('T')[0];
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        if (!isWeekend && !holidays.has(isoDate)) workingDays += 1;
        cursor.setDate(cursor.getDate() + 1);
    }

    return { workingDays, totalDays };
}

export function timeDifference(startISO, endISO) {
    const start = new Date(startISO);
    const end = new Date(endISO);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

    const totalMs = Math.abs(end.getTime() - start.getTime());
    const totalSeconds = Math.floor(totalMs / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds, totalMs };
}