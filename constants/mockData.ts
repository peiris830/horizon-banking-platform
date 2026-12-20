// Temporary mock data for the dashboard until real bank data is wired up.
export const mockAccounts: Account[] = [
  {
    id: "mock-1",
    availableBalance: 1250,
    currentBalance: 1250,
    officialName: "Horizon Everyday Checking",
    mask: "1234",
    institutionId: "mock-bank-1",
    name: "Everyday Checking",
    type: "depository",
    subtype: "checking",
    bankItemId: "demo",
    institutionName: "Horizon Demo Bank",
  },
  {
    id: "mock-2",
    availableBalance: 2500,
    currentBalance: 2500,
    officialName: "Horizon High-Yield Savings",
    mask: "5678",
    institutionId: "mock-bank-2",
    name: "Savings",
    type: "depository",
    subtype: "savings",
    bankItemId: "demo",
    institutionName: "Horizon Demo Bank",
  },
  {
    id: "mock-3",
    availableBalance: 6250, // $10,000 limit minus $3,750 owed
    currentBalance: 3750,
    officialName: "Horizon Platinum Credit",
    mask: "9012",
    institutionId: "mock-bank-3",
    name: "Credit Card",
    type: "credit",
    subtype: "credit card",
    bankItemId: "demo",
    institutionName: "Horizon Demo Bank",
  },
];

// Mock transactions, shaped like Plaid's: a positive amount is money leaving the
// account, a negative amount is money coming in. Dates are YYYY-MM-DD.
type MockTransactionTemplate = {
    accountId: string;
    name: string;
    amount: number;
    category: string;
    paymentChannel: "online" | "in store" | "other";
};

const templates: MockTransactionTemplate[] = [
    { accountId: "mock-1", name: "Payroll Deposit", amount: -2150, category: "Income", paymentChannel: "other" },
    { accountId: "mock-1", name: "Spotify", amount: 11.99, category: "Entertainment", paymentChannel: "online" },
    { accountId: "mock-1", name: "Fresh Market", amount: 64.2, category: "Food and Drink", paymentChannel: "in store" },
    { accountId: "mock-1", name: "Rent Payment", amount: 1200, category: "Rent and Utilities", paymentChannel: "other" },
    { accountId: "mock-1", name: "Corner Coffee", amount: 4.75, category: "Food and Drink", paymentChannel: "in store" },
    { accountId: "mock-1", name: "Transfer to Savings", amount: 300, category: "Transfer", paymentChannel: "other" },
    { accountId: "mock-1", name: "Electric Company", amount: 82.4, category: "Rent and Utilities", paymentChannel: "online" },
    { accountId: "mock-1", name: "ATM Fee", amount: 2.5, category: "Bank Fees", paymentChannel: "other" },
    { accountId: "mock-2", name: "Transfer from Checking", amount: -300, category: "Transfer", paymentChannel: "other" },
    { accountId: "mock-2", name: "Interest Payment", amount: -6.25, category: "Income", paymentChannel: "other" },
    { accountId: "mock-3", name: "City Airlines", amount: 420, category: "Travel", paymentChannel: "online" },
    { accountId: "mock-3", name: "Bookstore", amount: 38.5, category: "Shopping", paymentChannel: "in store" },
    { accountId: "mock-3", name: "Ride Share", amount: 18.3, category: "Travel", paymentChannel: "online" },
    { accountId: "mock-3", name: "Card Payment, Thank You", amount: -500, category: "Payment", paymentChannel: "other" },
    { accountId: "mock-3", name: "Streaming Service", amount: 15.49, category: "Entertainment", paymentChannel: "online" },
];

// Repeat the templates over ~10 weeks so the history page has several pages.
// The two most recent transactions are pending, as freshly made ones would be.
const REFERENCE_DATE = Date.UTC(2026, 11, 15);
const DAY_MS = 24 * 60 * 60 * 1000;

export const mockTransactions = Array.from({ length: 5 }, (_, round) =>
    templates.map((template, index) => {
        const daysAgo = round * 14 + index;
        return {
            id: `mock-tx-${round}-${index}`,
            ...template,
            date: new Date(REFERENCE_DATE - daysAgo * DAY_MS).toISOString().slice(0, 10),
            pending: round === 0 && index < 2,
        };
    })
).flat();
