export const CURRENCIES = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'INR', symbol: 'Rs.' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'CAD', symbol: 'C$' },
];

export function formatCurrency(amount, symbol) {
    const value = Number(amount);
    return `${symbol}${(Number.isFinite(value) ? value : 0).toFixed(2)}`;
}