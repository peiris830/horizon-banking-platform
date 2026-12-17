"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { transfer, user as userTable } from "@/lib/db/schema";
import { getAccounts, isCashAccount } from "@/lib/data/accounts";
import { getSentFromAccountCents } from "@/lib/data/transfers";
import { requireUser } from "@/lib/session";
import { formatAmount } from "@/lib/utils";
import { dollarsToCents, transferSchema } from "@/lib/validation/transfer";

const MAX_TRANSFERS_PER_MINUTE = 5;

const requestSchema = transferSchema.extend({ idempotencyKey: z.uuid() });

export type TransferResult =
    | { ok: true; message: string }
    | { ok: false; error: string; field?: "sourceAccountId" | "recipientEmail" | "amount" | "note" };

/**
 * Records a simulated transfer. Every check the form makes is repeated here, plus the
 * ones only the server can make: account ownership, balance, recipient and rate limit.
 */
export const createTransfer = async (input: unknown): Promise<TransferResult> => {
    const currentUser = await requireUser();
    const parsed = requestSchema.safeParse(input);
    if (!parsed.success) {
        const issue = parsed.error.issues[0];
        const field = issue?.path[0];
        return {
            ok: false,
            error: issue?.message ?? "Check the transfer details.",
            field: field === "sourceAccountId" || field === "recipientEmail" || field === "amount" || field === "note" ? field : undefined,
        };
    }
    const { sourceAccountId, recipientEmail, amount, note, idempotencyKey } = parsed.data;
    const amountCents = dollarsToCents(amount)!;

    // Same submission again (e.g. a double-click): report success without sending twice.
    const [existing] = await db
        .select({ id: transfer.id })
        .from(transfer)
        .where(and(eq(transfer.senderId, currentUser.id), eq(transfer.idempotencyKey, idempotencyKey)));
    if (existing) return { ok: true, message: "Transfer sent." };

    const [recent] = await db
        .select({ value: count() })
        .from(transfer)
        .where(and(eq(transfer.senderId, currentUser.id), gt(transfer.createdAt, sql`now() - interval '1 minute'`)));
    if ((recent?.value ?? 0) >= MAX_TRANSFERS_PER_MINUTE) {
        return { ok: false, error: "Too many transfers. Please wait a minute and try again." };
    }

    const { accounts } = await getAccounts(currentUser.id);
    const source = accounts.find((account) => account.id === sourceAccountId);
    if (!source || !isCashAccount(source)) {
        return { ok: false, error: "Choose one of your checking or savings accounts.", field: "sourceAccountId" };
    }

    const [recipient] = await db
        .select({ id: userTable.id, name: userTable.name })
        .from(userTable)
        .where(eq(sql`lower(${userTable.email})`, recipientEmail));
    if (!recipient) {
        return { ok: false, error: "There's no Horizon user with that email.", field: "recipientEmail" };
    }
    if (recipient.id === currentUser.id) {
        return { ok: false, error: "You can't send money to yourself.", field: "recipientEmail" };
    }

    // Balances come from the bank and don't change, so subtract what was already sent.
    const availableCents = Math.round(source.availableBalance * 100) - (await getSentFromAccountCents(currentUser.id, source.id));
    if (amountCents > availableCents) {
        return {
            ok: false,
            error: `That's more than the ${formatAmount(Math.max(availableCents, 0) / 100)} available in ${source.name}.`,
            field: "amount",
        };
    }

    // Money arrives in the recipient's first checking account, or else any cash account.
    const recipientAccounts = (await getAccounts(recipient.id)).accounts.filter(isCashAccount);
    const destination = recipientAccounts.find((account) => account.subtype === "checking") ?? recipientAccounts[0];
    if (!destination) {
        return { ok: false, error: "That person has no account that can receive money yet.", field: "recipientEmail" };
    }

    await db
        .insert(transfer)
        .values({
            id: randomUUID(),
            senderId: currentUser.id,
            recipientId: recipient.id,
            sourceAccountId: source.id,
            sourceAccountName: source.name,
            recipientAccountId: destination.id,
            recipientAccountName: destination.name,
            amountCents,
            note: note || null,
            idempotencyKey,
        })
        // A simultaneous duplicate submit loses the race here instead of sending twice.
        .onConflictDoNothing({ target: [transfer.senderId, transfer.idempotencyKey] });

    revalidatePath("/", "layout");
    return { ok: true, message: `Sent ${formatAmount(amountCents / 100)} to ${recipient.name}.` };
};
