import "server-only";
import { cache } from "react";
import { and, desc, eq, or, sum } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/lib/db";
import { transfer, user } from "@/lib/db/schema";
import type { BankTransaction } from "@/lib/data/transactions";

export type TransferRecord = {
    id: string;
    direction: "sent" | "received";
    /** The other person's name. */
    counterpartyName: string;
    /** This user's account the money left (sent) or arrived in (received). */
    accountId: string;
    accountName: string;
    amount: number;
    note: string | null;
    status: string;
    createdAt: Date;
};

const sender = alias(user, "sender");
const recipient = alias(user, "recipient");

/** Transfers the user sent or received, newest first. */
export const getTransfers = cache(async (userId: string, limit = 50): Promise<TransferRecord[]> => {
    const rows = await db
        .select({
            id: transfer.id,
            senderId: transfer.senderId,
            senderName: sender.name,
            recipientName: recipient.name,
            sourceAccountId: transfer.sourceAccountId,
            sourceAccountName: transfer.sourceAccountName,
            recipientAccountId: transfer.recipientAccountId,
            recipientAccountName: transfer.recipientAccountName,
            amountCents: transfer.amountCents,
            note: transfer.note,
            status: transfer.status,
            createdAt: transfer.createdAt,
        })
        .from(transfer)
        .innerJoin(sender, eq(sender.id, transfer.senderId))
        .innerJoin(recipient, eq(recipient.id, transfer.recipientId))
        .where(or(eq(transfer.senderId, userId), eq(transfer.recipientId, userId)))
        .orderBy(desc(transfer.createdAt))
        .limit(limit);

    return rows.map((row) => {
        const sent = row.senderId === userId;
        return {
            id: row.id,
            direction: sent ? "sent" : "received",
            counterpartyName: sent ? row.recipientName : row.senderName,
            accountId: sent ? row.sourceAccountId : row.recipientAccountId,
            accountName: sent ? row.sourceAccountName : row.recipientAccountName,
            amount: row.amountCents / 100,
            note: row.note,
            status: row.status,
            createdAt: row.createdAt,
        };
    });
});

/** Total already sent from one of the user's accounts, in cents. */
export const getSentFromAccountCents = async (userId: string, accountId: string) => {
    const [row] = await db
        .select({ total: sum(transfer.amountCents) })
        .from(transfer)
        .where(and(eq(transfer.senderId, userId), eq(transfer.sourceAccountId, accountId)));
    return Number(row?.total ?? 0);
};

/** A transfer as a row in Transaction History (Plaid's sign: positive = money out). */
export const transferToTransaction = (item: TransferRecord): BankTransaction => ({
    id: `transfer-${item.id}`,
    accountId: item.accountId,
    name: `${item.direction === "sent" ? "Transfer to" : "Transfer from"} ${item.counterpartyName} (simulated)`,
    amount: item.direction === "sent" ? item.amount : -item.amount,
    category: "Transfer",
    date: item.createdAt.toISOString().slice(0, 10),
    pending: false,
    paymentChannel: "other",
});
