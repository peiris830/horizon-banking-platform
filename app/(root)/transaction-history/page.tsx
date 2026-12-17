import Link from "next/link";
import HeaderBox from "@/components/HeaderBox";
import Pagination from "@/components/Pagination";
import TransactionsTable from "@/components/TransactionsTable";
import { requireUser } from "@/lib/session";
import { getAccounts } from "@/lib/data/accounts";
import { getTransactions } from "@/lib/data/transactions";
import { getTransfers, transferToTransaction } from "@/lib/data/transfers";
import { cn, formatAmount, isDebtAccount } from "@/lib/utils";

const PAGE_SIZE = 10;

type TransactionHistoryProps = {
    searchParams: Promise<{ account?: string | string[]; page?: string | string[] }>;
};

const firstValue = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

const TransactionHistory = async ({ searchParams }: TransactionHistoryProps) => {
    const user = await requireUser();
    const params = await searchParams;
    const { accounts, isDemo } = await getAccounts(user.id);

    // Unknown or missing account IDs fall back to the first account.
    const requestedAccountId = firstValue(params.account);
    const account = accounts.find((item) => item.id === requestedAccountId) ?? accounts[0];

    const hrefFor = (accountId: string, page: number) => {
        const query = new URLSearchParams({ account: accountId });
        if (page > 1) query.set("page", String(page));
        return `/transaction-history?${query.toString()}`;
    };

    const header = (
        <HeaderBox
            title="Transaction History"
            subtext="See your bank details and transactions."
        />
    );

    if (!account) {
        return (
            <section className="flex w-full flex-col gap-8 px-5 py-7 sm:px-8 lg:py-12">
                {header}
                <p className="text-14 text-gray-600">Connect a bank to see your transactions here.</p>
            </section>
        );
    }

    const [bankResult, transfers] = await Promise.all([getTransactions(user.id, account), getTransfers(user.id)]);
    const { status } = bankResult;
    // Simulated transfers sit alongside the bank's own transactions, newest first.
    const transactions = [
        ...transfers.filter((item) => item.accountId === account.id).map(transferToTransaction),
        ...bankResult.transactions,
    ].sort((a, b) => b.date.localeCompare(a.date));
    const totalPages = Math.max(1, Math.ceil(transactions.length / PAGE_SIZE));
    const requestedPage = Number.parseInt(firstValue(params.page) ?? "1", 10);
    const page = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), totalPages) : 1;
    const pageTransactions = transactions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const isDebt = isDebtAccount(account);

    return (
        <section className="flex w-full flex-col gap-8 overflow-y-auto px-5 py-7 sm:px-8 lg:py-12">
            {header}

            {isDemo && (
                <p className="text-14 w-fit rounded-lg bg-blue-25 px-3 py-2 text-blue-700">
                    Demo data: these transactions are examples until you connect a bank.
                </p>
            )}

            <nav aria-label="Accounts" className="flex shrink-0 gap-2 overflow-x-auto border-b border-gray-200">
                {accounts.map((item) => {
                    const isActive = item.id === account.id;
                    return (
                        <Link
                            key={item.id}
                            href={hrefFor(item.id, 1)}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "text-14 -mb-px whitespace-nowrap border-b-2 px-3 py-2 font-semibold",
                                isActive ? "border-bankGradient text-bankGradient" : "border-transparent text-gray-600"
                            )}
                        >
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="transactions-account">
                <div className="flex flex-col gap-1">
                    <h2 className="text-18 font-bold text-white">{account.officialName}</h2>
                    <p className="text-14 text-blue-25">
                        <span aria-hidden="true">●●●● </span>
                        <span className="sr-only">ending in </span>
                        {account.mask}
                    </p>
                </div>
                <div className="transactions-account-balance">
                    <p className="text-14">{isDebt ? "Amount owed" : "Current balance"}</p>
                    <p className="text-24 text-center font-bold">{formatAmount(account.currentBalance)}</p>
                </div>
            </div>

            {status === "preparing" ? (
                <p role="status" className="text-14 text-gray-600">
                    Your bank is still sending its transaction history. This usually takes a few seconds; refresh the page to check again.
                </p>
            ) : status === "unavailable" ? (
                <p role="status" className="text-14 w-fit rounded-lg bg-[#FEF3F2] px-3 py-2 text-[#B42318]">
                    Couldn&apos;t load transactions from {account.institutionName} right now. Please try again later.
                </p>
            ) : transactions.length === 0 ? (
                <p className="text-14 text-gray-600">No transactions for this account yet.</p>
            ) : (
                <div className="flex flex-col gap-4">
                    <TransactionsTable transactions={pageTransactions} />
                    <Pagination
                        page={page}
                        totalPages={totalPages}
                        hrefForPage={(target) => hrefFor(account.id, target)}
                    />
                </div>
            )}
        </section>
    );
};

export default TransactionHistory;
