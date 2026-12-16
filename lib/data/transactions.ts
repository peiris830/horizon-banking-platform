import "server-only";
import { mockTransactions } from "@/constants/mockData";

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

// Single place pages get transactions from. Returns mock data for now;
// step 16 replaces it with Plaid sandbox transactions for the account.
export const getTransactions = async (userId: string, accountId: string): Promise<BankTransaction[]> => {
    void userId;
    return mockTransactions
        .filter((transaction) => transaction.accountId === accountId)
        .sort((a, b) => b.date.localeCompare(a.date));
};
