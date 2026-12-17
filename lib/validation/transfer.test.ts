import { describe, expect, it } from "vitest";
import { dollarsToCents, transferSchema } from "./transfer";

describe("dollarsToCents", () => {
    it.each([
        ["25", 2500],
        ["25.5", 2550],
        ["25.50", 2550],
        ["0.05", 5],
        [" 7.20 ", 720],
        ["10000", 1_000_000],
    ])("converts %j to %i cents", (input, cents) => {
        expect(dollarsToCents(input)).toBe(cents);
    });

    it.each(["", "abc", "-5", "1e3", "1.999", "1,000", "$5", ".5", "5."])("rejects %j", (input) => {
        expect(dollarsToCents(input)).toBeNull();
    });
});

describe("transferSchema", () => {
    const valid = { sourceAccountId: "acc-1", recipientEmail: "Sam@Example.com ", amount: "25.50", note: "Dinner" };

    it("accepts a valid transfer and normalises the email", () => {
        const result = transferSchema.parse(valid);
        expect(result.recipientEmail).toBe("sam@example.com");
    });

    it.each([
        ["0", "The amount must be more than $0"],
        ["10000.01", "You can send up to $10,000 at a time"],
        ["12.345", "Enter an amount like 25 or 25.50"],
    ])("rejects amount %j", (amount, message) => {
        const result = transferSchema.safeParse({ ...valid, amount });
        expect(result.success).toBe(false);
        expect(result.error?.issues[0]?.message).toBe(message);
    });

    it("rejects an invalid email and a long note", () => {
        expect(transferSchema.safeParse({ ...valid, recipientEmail: "not-an-email" }).success).toBe(false);
        expect(transferSchema.safeParse({ ...valid, note: "x".repeat(141) }).success).toBe(false);
    });
});
