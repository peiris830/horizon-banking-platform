import "server-only";
import { cache } from "react";
import type { Plaid } from "plaid";
import { mockTransactions } from "@/constants/mockData";
import { getBankConnections, type BankConnection } from "@/lib/data/accounts";
import { getPlaidClient, getPlaidErrorCode } from "@/lib/plaid";

export type BankTransaction = {
    id: string;
    accountId: string;
    name: string;
    /** Plaid convention: positive = money out of the account, negative = money in. */
    amount: number;
    category: string;
    /** YYYY-MM-DD */
    date: string;
    pending: boolean;
    paymentChannel: string;
};

export type TransactionsResult = {
    transactions: BankTransaction[];
    /**
     * "preparing": Plaid is still fetching history for a newly linked bank (usually seconds).
     * "unavailable": the bank couldn't be reached right now.
     */
    status: "ready" | "preparing" | "unavailable";
};

const HISTORY_DAYS = 90;
const MAX_TRANSACTIONS = 500;

// Plaid's category codes, e.g. "FOOD_AND_DRINK", mapped to the labels the badges use.
const categoryLabels: Record<string, string> = {
    TRANSFER_IN: "Transfer",
    TRANSFER_OUT: "Transfer",
    LOAN_PAYMENTS: "Payment",
    GENERAL_MERCHANDISE: "Shopping",
};

export const toCategoryLabel = (code: string | undefined) => {
    if (!code) return "Other";
    if (categoryLabels[code]) return categoryLabels[code];
    const words = code.toLowerCase().split("_");
    return words.map((word, i) => (i > 0 && word === "and" ? word : word.charAt(0).toUpperCase() + word.slice(1))).join(" ");
};

const toBankTransaction = (transaction: Plaid.Transaction): BankTransaction => ({
    id: transaction.transaction_id,
    accountId: transaction.account_id,
    name: transaction.merchant_name ?? transaction.name ?? "Transaction",
    amount: transaction.amount,
    category: toCategoryLabel(transaction.personal_finance_category?.primary),
    date: transaction.date,
    pending: transaction.pending,
    paymentChannel: transaction.payment_channel,
});

const toIsoDate = (date: Date) => date.toISOString().slice(0, 10);

const DAY_MS = 24 * 60 * 60 * 1000;

/** Up to MAX_TRANSACTIONS from one linked bank, optionally for some of its accounts only. */
const fetchPlaidTransactions = async (
    connection: BankConnection,
    days: number,
    accountIds?: string[]
): Promise<TransactionsResult> => {
    const end = new Date();
    const start = new Date(end.getTime() - days * DAY_MS);

    try {
        const pages = await getPlaidClient().transactions.get({
            access_token: connection.accessToken,
            start_date: toIsoDate(start),
            end_date: toIsoDate(end),
            options: { ...(accountIds && { account_ids: accountIds }), count: 100 },
        });

        const transactions: BankTransaction[] = [];
        for await (const transaction of pages) {
            transactions.push(toBankTransaction(transaction));
            if (transactions.length >= MAX_TRANSACTIONS) break;
        }
        return { transactions, status: "ready" };
    } catch (error) {
        const code = getPlaidErrorCode(error);
        if (code === "PRODUCT_NOT_READY") return { transactions: [], status: "preparing" };
        console.error("Loading transactions failed", connection.id, code ?? error);
        return { transactions: [], status: "unavailable" };
    }
};

const newestFirst = (a: BankTransaction, b: BankTransaction) => b.date.localeCompare(a.date);

/** Transactions for one account, newest first: from Plaid for linked banks, examples otherwise. */
export const getTransactions = async (userId: string, account: Account): Promise<TransactionsResult> => {
    if (account.bankItemId === "demo") {
        const transactions = mockTransactions.filter((transaction) => transaction.accountId === account.id).sort(newestFirst);
        return { transactions, status: "ready" };
    }

    const connection = (await getBankConnections(userId)).find((item) => item.id === account.bankItemId);
    if (!connection) return { transactions: [], status: "unavailable" };

    const result = await fetchPlaidTransactions(connection, HISTORY_DAYS, [account.id]);
    return { ...result, transactions: result.transactions.sort(newestFirst) };
};

/**
 * The last `days` of transactions across all of the user's accounts, newest first.
 * One Plaid call per linked bank. "ready" only if every bank answered.
 */
export const getRecentTransactions = cache(async (userId: string, isDemo: boolean, days = 30): Promise<TransactionsResult> => {
    if (isDemo) {
        // Demo data is fixed in time, so take its most recent stretch rather than the calendar's.
        const sorted = [...mockTransactions].sort(newestFirst);
        const newest = sorted[0] ? Date.parse(sorted[0].date) : 0;
        return { transactions: sorted.filter((t) => Date.parse(t.date) > newest - days * DAY_MS), status: "ready" };
    }

    const connections = await getBankConnections(userId);
    const results = await Promise.all(connections.map((connection) => fetchPlaidTransactions(connection, days)));
    const status = results.find((r) => r.status === "unavailable")?.status ?? results.find((r) => r.status === "preparing")?.status ?? "ready";
    return { transactions: results.flatMap((r) => r.transactions).sort(newestFirst), status };
});
