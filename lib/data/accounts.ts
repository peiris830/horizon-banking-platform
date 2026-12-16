import "server-only";
import { mockAccounts } from "@/constants/mockData";

// Single place pages get bank accounts from. Returns mock data for now;
// step 16 replaces the body with Plaid sandbox data for the given user.
export const getAccounts = async (userId: string): Promise<Account[]> => {
    void userId;
    return mockAccounts;
};

// Checking and savings ("depository") accounts hold your money. For credit and loan
// accounts, the current balance is what you owe, so it must not be added to the total.
export const isCashAccount = (account: Account) => account.type === "depository";

export const getTotalBalance = (accounts: Account[]) =>
    accounts
        .filter(isCashAccount)
        .reduce((total, account) => total + account.currentBalance, 0);
