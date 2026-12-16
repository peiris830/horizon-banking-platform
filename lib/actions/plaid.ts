"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { bankItem } from "@/lib/db/schema";
import { decrypt, encrypt } from "@/lib/crypto";
import { getPlaidClient, getPlaidErrorCode, PLAID_COUNTRY_CODES, PLAID_PRODUCTS } from "@/lib/plaid";
import { requireUser } from "@/lib/session";

type ActionResult = { ok: true } | { ok: false; error: string };

/** Short-lived token the browser needs to open Plaid Link for the signed-in user. */
export const createLinkToken = async (): Promise<{ linkToken: string } | { error: string }> => {
    const user = await requireUser();
    try {
        const response = await getPlaidClient().link.createToken({
            user: { client_user_id: user.id },
            client_name: "Horizon",
            products: PLAID_PRODUCTS,
            country_codes: PLAID_COUNTRY_CODES,
            language: "en",
        });
        return { linkToken: response.link_token };
    } catch (error) {
        console.error("Plaid link token failed", getPlaidErrorCode(error) ?? error);
        return { error: "Couldn't start bank connection. Please try again later." };
    }
};

const publicTokenSchema = z.string().trim().min(1).max(200).startsWith("public-");

/**
 * Swaps the one-time public token from Plaid Link for a long-lived access token
 * and stores it encrypted. The access token never leaves the server.
 */
export const exchangePublicToken = async (publicToken: unknown): Promise<ActionResult> => {
    const user = await requireUser();
    const parsed = publicTokenSchema.safeParse(publicToken);
    if (!parsed.success) return { ok: false, error: "Invalid bank connection. Please try again." };

    const plaid = getPlaidClient();
    let accessToken: string;
    let itemId: string;
    try {
        ({ access_token: accessToken, item_id: itemId } = await plaid.item.exchangePublicToken({
            public_token: parsed.data,
        }));
    } catch (error) {
        console.error("Plaid token exchange failed", getPlaidErrorCode(error) ?? error);
        return { ok: false, error: "Couldn't connect your bank. Please try again." };
    }

    try {
        const { item } = await plaid.item.get({ access_token: accessToken });
        await db.insert(bankItem).values({
            id: randomUUID(),
            userId: user.id,
            plaidItemId: itemId,
            accessToken: encrypt(accessToken),
            institutionId: item.institution_id ?? null,
            institutionName: item.institution_name ?? null,
        });
    } catch (error) {
        console.error("Saving bank connection failed", getPlaidErrorCode(error) ?? error);
        // Don't leave a live connection at Plaid that we have no record of.
        await plaid.item.remove({ access_token: accessToken }).catch(() => undefined);
        return { ok: false, error: "Couldn't save your bank connection. Please try again." };
    }

    revalidatePath("/", "layout");
    return { ok: true };
};

/**
 * Disconnects a linked bank: revokes the access token at Plaid, then deletes our copy.
 * Only the bank's owner can do this.
 */
export const disconnectBank = async (bankItemId: unknown): Promise<ActionResult> => {
    const user = await requireUser();
    const parsed = z.uuid().safeParse(bankItemId);
    if (!parsed.success) return { ok: false, error: "Bank not found." };

    const ownedByUser = and(eq(bankItem.id, parsed.data), eq(bankItem.userId, user.id));
    const [row] = await db.select({ accessToken: bankItem.accessToken }).from(bankItem).where(ownedByUser);
    if (!row) return { ok: false, error: "Bank not found." };

    try {
        await getPlaidClient().item.remove({ access_token: decrypt(row.accessToken) });
    } catch (error) {
        const code = getPlaidErrorCode(error);
        // Already gone at Plaid (e.g. removed earlier): still delete our record.
        if (code !== "ITEM_NOT_FOUND" && code !== "INVALID_ACCESS_TOKEN") {
            console.error("Plaid item remove failed", code ?? error);
            return { ok: false, error: "Couldn't disconnect the bank. Please try again." };
        }
    }

    await db.delete(bankItem).where(ownedByUser);
    revalidatePath("/", "layout");
    return { ok: true };
};
