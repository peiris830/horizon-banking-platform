import Link from "next/link";
import TransactionsTable from "@/components/TransactionsTable";
import type { BankTransaction, TransactionsResult } from "@/lib/data/transactions";

type RecentTransactionsProps = {
    transactions: BankTransaction[];
    status: TransactionsResult["status"];
};

const RecentTransactions = ({ transactions, status }: RecentTransactionsProps) => (
    <section aria-labelledby="recent-transactions" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
            <h2 id="recent-transactions" className="header-2">
                Recent transactions
            </h2>
            <Link href="/transaction-history" className="text-14 font-semibold text-bankGradient hover:underline">
                View all
            </Link>
        </div>
        {status === "preparing" && transactions.length === 0 ? (
            <p role="status" className="text-14 text-gray-600">
                Your bank is still sending its transaction history. Refresh in a few seconds.
            </p>
        ) : transactions.length === 0 ? (
            <p className="text-14 text-gray-600">No transactions in the last 30 days.</p>
        ) : (
            <TransactionsTable transactions={transactions} />
        )}
        {status === "unavailable" && (
            <p role="status" className="text-14 text-[#B42318]">
                Some banks couldn&apos;t be reached, so this list may be incomplete.
            </p>
        )}
    </section>
);

export default RecentTransactions;
