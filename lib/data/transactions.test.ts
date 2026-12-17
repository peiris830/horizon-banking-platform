import { describe, expect, it } from "vitest";
import { mockAccounts } from "@/constants/mockData";
import { getTransactions, toCategoryLabel } from "./transactions";

describe("toCategoryLabel", () => {
    it.each([
        ["FOOD_AND_DRINK", "Food and Drink"],
        ["TRANSFER_IN", "Transfer"],
        ["TRANSFER_OUT", "Transfer"],
        ["LOAN_PAYMENTS", "Payment"],
        ["GENERAL_MERCHANDISE", "Shopping"],
        ["RENT_AND_UTILITIES", "Rent and Utilities"],
        ["TRAVEL", "Travel"],
        [undefined, "Other"],
    ])("maps %j to %j", (code, label) => {
        expect(toCategoryLabel(code)).toBe(label);
    });
});

describe("getTransactions for demo accounts", () => {
    it("returns only that account's transactions, newest first", async () => {
        const checking = mockAccounts[0];
        const { transactions, status } = await getTransactions("any-user", checking);
        expect(status).toBe("ready");
        expect(transactions.length).toBeGreaterThan(0);
        expect(transactions.every((t) => t.accountId === checking.id)).toBe(true);
        const dates = transactions.map((t) => t.date);
        expect(dates).toEqual([...dates].sort().reverse());
    });
});
