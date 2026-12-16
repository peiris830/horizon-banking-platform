import "server-only";
import { mockAccounts } from "@/constants/mockData";

// Single place pages get bank accounts from. Returns mock data for now;
// step 16 replaces the body with Plaid sandbox data for the given user.
export const getAccounts = async (userId: string): Promise<Account[]> => {
    void userId;
    return mockAccounts;
};

export const getTotalBalance = (accounts: Account[]) =>
    accounts.reduce((total, account) => total + account.currentBalance, 0);
