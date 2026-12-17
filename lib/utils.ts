import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

/** 1234.5 -> "$1,234.50" */
export function formatAmount(amount: number): string {
  return currencyFormatter.format(amount);
}

/** Credit cards and loans: the current balance is money owed, not money held. */
export const isDebtAccount = (account: Pick<Account, "type">) =>
  account.type === "credit" || account.type === "loan";

// Checking and savings ("depository") accounts hold your money. For credit and loan
// accounts, the current balance is what you owe, so it must not be added to the total.
export const isCashAccount = (account: Pick<Account, "type">) => account.type === "depository";

export const getTotalBalance = (accounts: Pick<Account, "type" | "currentBalance">[]) =>
  accounts
    .filter(isCashAccount)
    .reduce((total, account) => total + account.currentBalance, 0);

/** "checking" -> "Checking", "cd" -> "CD", "credit card" -> "Credit Card". */
export const formatAccountSubtype = (subtype: string) =>
  subtype
    .split(" ")
    .map((word) => (word.length <= 3 ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
