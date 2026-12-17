import { describe, expect, it } from "vitest";
import { formatAccountSubtype, formatAmount, getTotalBalance, isCashAccount, isDebtAccount } from "./utils";

const account = (type: string, currentBalance: number) => ({ type, currentBalance });

describe("getTotalBalance", () => {
    it("adds only cash (depository) accounts", () => {
        const accounts = [
            account("depository", 110),
            account("depository", 210),
            account("credit", 410), // money owed
            account("loan", 65_262), // money owed
            account("investment", 320.76), // not cash
        ];
        expect(getTotalBalance(accounts)).toBe(320);
    });

    it("is 0 with no accounts", () => {
        expect(getTotalBalance([])).toBe(0);
    });
});

describe("account type helpers", () => {
    it("treats credit cards and loans as debt", () => {
        expect(isDebtAccount({ type: "credit" })).toBe(true);
        expect(isDebtAccount({ type: "loan" })).toBe(true);
        expect(isDebtAccount({ type: "depository" })).toBe(false);
        expect(isCashAccount({ type: "depository" })).toBe(true);
        expect(isCashAccount({ type: "investment" })).toBe(false);
    });

    it.each([
        ["checking", "Checking"],
        ["cd", "CD"],
        ["credit card", "Credit Card"],
        ["money market", "Money Market"],
        ["401k", "401k"],
    ])("formats subtype %j as %j", (input, expected) => {
        expect(formatAccountSubtype(input)).toBe(expected);
    });
});

describe("formatAmount", () => {
    it("formats US dollars with cents", () => {
        expect(formatAmount(1234.5)).toBe("$1,234.50");
        expect(formatAmount(0)).toBe("$0.00");
        expect(formatAmount(-5)).toBe("-$5.00");
    });
});
