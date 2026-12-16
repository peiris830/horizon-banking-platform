import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import type { Plaid } from "plaid";
import { mockAccounts } from "@/constants/mockData";
import { db } from "@/lib/db";
import { bankItem } from "@/lib/db/schema";
import { decrypt } from "@/lib/crypto";
import { getPlaidClient, getPlaidErrorCode } from "@/lib/plaid";

export type BankConnection = {
    id: string;
    institutionId: string;
    institutionName: string;
    /** Decrypted Plaid access token. Server-only: never pass this to a client component. */
    accessToken: string;
};

export type AccountsResult = {
    accounts: Account[];
    /** True when the user has no linked bank and is seeing example data. */
    isDemo: boolean;
    /** Linked banks whose accounts couldn't be loaded right now. */
    unavailableBanks: string[];
};

/** The user's linked banks, with access tokens decrypted. */
export const getBankConnections = cache(async (userId: string): Promise<BankConnection[]> => {
    const rows = await db
        .select({
            id: bankItem.id,
            institutionId: bankItem.institutionId,
            institutionName: bankItem.institutionName,
            accessToken: bankItem.accessToken,
        })
        .from(bankItem)
        .where(eq(bankItem.userId, userId))
        .orderBy(bankItem.createdAt);

    return rows.map((row) => ({
        id: row.id,
        institutionId: row.institutionId ?? "",
        institutionName: row.institutionName ?? "Your bank",
        accessToken: decrypt(row.accessToken),
    }));
});

// Plaid leaves "available" empty for some accounts. For cash accounts the current
// balance is the best stand-in; for credit cards, it's the limit minus what's owed.
const getAvailableBalance = ({ type, balances }: Plaid.AccountBase) => {
    if (balances.available != null) return balances.available;
    const current = balances.current ?? 0;
    if (type === "depository") return current;
    if (type === "credit" && balances.limit != null) return Math.max(balances.limit - current, 0);
    return 0;
};

const toAccount = (account: Plaid.AccountBase, connection: BankConnection): Account => {
    const current = account.balances.current ?? 0;
    return {
        id: account.account_id,
        currentBalance: current,
        availableBalance: getAvailableBalance(account),
        name: account.name,
        officialName: account.official_name ?? account.name,
        mask: account.mask ?? "",
        type: account.type,
        subtype: account.subtype ?? account.type,
        institutionId: connection.institutionId,
        bankItemId: connection.id,
        institutionName: connection.institutionName,
    };
};

/**
 * Single place pages get bank accounts from: live Plaid accounts for users who have
 * linked a bank, example accounts otherwise. Cached per request, so a page and its
 * layout can both call it without asking Plaid twice.
 */
export const getAccounts = cache(async (userId: string): Promise<AccountsResult> => {
    const connections = await getBankConnections(userId);
    if (connections.length === 0) {
        return { accounts: mockAccounts, isDemo: true, unavailableBanks: [] };
    }

    const plaid = getPlaidClient();
    const results = await Promise.all(
        connections.map(async (connection) => {
            try {
                const response = await plaid.accounts.get({ access_token: connection.accessToken });
                return response.accounts.map((account) => toAccount(account, connection));
            } catch (error) {
                console.error("Loading accounts failed", connection.id, getPlaidErrorCode(error) ?? error);
                return connection.institutionName;
            }
        })
    );

    return {
        accounts: results.flatMap((result) => (typeof result === "string" ? [] : result)),
        isDemo: false,
        unavailableBanks: results.filter((result): result is string => typeof result === "string"),
    };
});

// Checking and savings ("depository") accounts hold your money. For credit and loan
// accounts, the current balance is what you owe, so it must not be added to the total.
export const isCashAccount = (account: Account) => account.type === "depository";

export const getTotalBalance = (accounts: Account[]) =>
    accounts
        .filter(isCashAccount)
        .reduce((total, account) => total + account.currentBalance, 0);
