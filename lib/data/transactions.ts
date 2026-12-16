import "server-only";
import type { Plaid } from "plaid";
import { mockTransactions } from "@/constants/mockData";
import { getBankConnections } from "@/lib/data/accounts";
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

/** Transactions for one account, newest first: from Plaid for linked banks, examples otherwise. */
export const getTransactions = async (userId: string, account: Account): Promise<TransactionsResult> => {
    if (account.bankItemId === "demo") {
        const transactions = mockTransactions
            .filter((transaction) => transaction.accountId === account.id)
            .sort((a, b) => b.date.localeCompare(a.date));
        return { transactions, status: "ready" };
    }

    const connection = (await getBankConnections(userId)).find((item) => item.id === account.bankItemId);
    if (!connection) return { transactions: [], status: "unavailable" };

    const end = new Date();
    const start = new Date(end.getTime() - HISTORY_DAYS * 24 * 60 * 60 * 1000);

    try {
        const pages = await getPlaidClient().transactions.get({
            access_token: connection.accessToken,
            start_date: toIsoDate(start),
            end_date: toIsoDate(end),
            options: { account_ids: [account.id], count: 100 },
        });

        const transactions: BankTransaction[] = [];
        for await (const transaction of pages) {
            transactions.push(toBankTransaction(transaction));
            if (transactions.length >= MAX_TRANSACTIONS) break;
        }
        transactions.sort((a, b) => b.date.localeCompare(a.date));
        return { transactions, status: "ready" };
    } catch (error) {
        const code = getPlaidErrorCode(error);
        if (code === "PRODUCT_NOT_READY") return { transactions: [], status: "preparing" };
        console.error("Loading transactions failed", connection.id, code ?? error);
        return { transactions: [], status: "unavailable" };
    }
};
