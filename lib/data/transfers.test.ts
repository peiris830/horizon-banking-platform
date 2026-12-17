import { describe, expect, it } from "vitest";
import { transferToTransaction, type TransferRecord } from "./transfers";

const record: TransferRecord = {
    id: "t1",
    direction: "sent",
    counterpartyName: "Sam Perera",
    accountId: "acc-1",
    accountName: "Checking",
    amount: 25.5,
    note: null,
    status: "completed",
    createdAt: new Date("2026-12-17T10:00:00Z"),
};

describe("transferToTransaction", () => {
    it("shows a sent transfer as money out (positive, Plaid's convention)", () => {
        const row = transferToTransaction(record);
        expect(row).toMatchObject({ amount: 25.5, category: "Transfer", date: "2026-12-17", accountId: "acc-1" });
        expect(row.name).toBe("Transfer to Sam Perera (simulated)");
    });

    it("shows a received transfer as money in (negative)", () => {
        const row = transferToTransaction({ ...record, direction: "received" });
        expect(row.amount).toBe(-25.5);
        expect(row.name).toBe("Transfer from Sam Perera (simulated)");
    });
});
