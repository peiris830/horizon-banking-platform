import { describe, expect, it } from "vitest";
import { summarizeSpending } from "./insights";

describe("summarizeSpending", () => {
    it("splits money in and out, leaving out transfers and debt payments", () => {
        const summary = summarizeSpending([
            { amount: -2150, category: "Income" },
            { amount: 64.2, category: "Food and Drink" },
            { amount: 35.8, category: "Food and Drink" },
            { amount: 300, category: "Transfer" }, // moving your own money
            { amount: -500, category: "Payment" }, // paying off a card
            { amount: 100, category: "Travel" },
        ]);
        expect(summary.moneyIn).toBe(2150);
        expect(summary.moneyOut).toBe(200);
        expect(summary.categories).toEqual([
            { name: "Food and Drink", amount: 100, share: 0.5 },
            { name: "Travel", amount: 100, share: 0.5 },
        ]);
    });

    it("groups everything after the top 4 categories as Other", () => {
        const names = ["A", "B", "C", "D", "E", "F"];
        const summary = summarizeSpending(names.map((category, i) => ({ category, amount: 60 - i * 10 })));
        expect(summary.categories.map((c) => c.name)).toEqual(["A", "B", "C", "D", "Other"]);
        expect(summary.categories.at(-1)?.amount).toBe(30); // E (20) + F (10)
        expect(summary.categories.reduce((sum, c) => sum + c.share, 0)).toBeCloseTo(1);
    });

    it("handles no spending", () => {
        expect(summarizeSpending([])).toEqual({ moneyIn: 0, moneyOut: 0, categories: [] });
    });

    it("keeps totals to whole cents", () => {
        expect(summarizeSpending([{ amount: 0.1, category: "X" }, { amount: 0.2, category: "X" }]).moneyOut).toBe(0.3);
    });
});
