// Spending summary for the home page. Pure, so it can be unit-tested.

// Moving money between your own accounts or paying off a card or loan isn't
// spending or income, so these categories are left out of both totals.
const EXCLUDED_CATEGORIES = new Set(["Transfer", "Payment"]);
const TOP_CATEGORIES = 4;

type SummaryInput = { amount: number; category: string };

export type SpendingSummary = {
    moneyIn: number;
    moneyOut: number;
    /** Biggest spending categories, largest first; the rest are grouped as "Other". */
    categories: { name: string; amount: number; share: number }[];
};

const roundCents = (value: number) => Math.round(value * 100) / 100;

/** Plaid's sign convention: a positive amount is money out, negative is money in. */
export const summarizeSpending = (transactions: SummaryInput[]): SpendingSummary => {
    let moneyIn = 0;
    let moneyOut = 0;
    const byCategory = new Map<string, number>();

    for (const { amount, category } of transactions) {
        if (EXCLUDED_CATEGORIES.has(category)) continue;
        if (amount < 0) {
            moneyIn += -amount;
        } else {
            moneyOut += amount;
            byCategory.set(category, (byCategory.get(category) ?? 0) + amount);
        }
    }

    const sorted = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, TOP_CATEGORIES);
    const otherTotal = sorted.slice(TOP_CATEGORIES).reduce((sum, [, amount]) => sum + amount, 0);
    if (otherTotal > 0) top.push(["Other", otherTotal]);

    return {
        moneyIn: roundCents(moneyIn),
        moneyOut: roundCents(moneyOut),
        categories: top.map(([name, amount]) => ({
            name,
            amount: roundCents(amount),
            share: moneyOut > 0 ? amount / moneyOut : 0,
        })),
    };
};
