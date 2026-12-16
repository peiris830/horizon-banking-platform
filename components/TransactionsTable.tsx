import CategoryBadge from "@/components/CategoryBadge";
import type { BankTransaction } from "@/lib/data/transactions";
import { cn, formatAmount } from "@/lib/utils";

// Dates are calendar days (YYYY-MM-DD), so format them in UTC to avoid shifting a day.
const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
});

const TransactionsTable = ({ transactions }: { transactions: BankTransaction[] }) => {
    return (
        <div className="shrink-0 overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left">
                <caption className="sr-only">Transactions, newest first</caption>
                <thead className="text-12 bg-gray-25 font-medium text-gray-600">
                    <tr>
                        <th scope="col" className="px-3 py-3 sm:px-4">Transaction</th>
                        <th scope="col" className="px-3 py-3 sm:px-4 text-right">Amount</th>
                        <th scope="col" className="px-3 py-3 sm:px-4 max-md:hidden">Status</th>
                        <th scope="col" className="px-3 py-3 sm:px-4">Date</th>
                        <th scope="col" className="px-3 py-3 sm:px-4 max-md:hidden">Category</th>
                    </tr>
                </thead>
                <tbody className="text-14 divide-y divide-gray-200">
                    {transactions.map((transaction) => {
                        const isMoneyIn = transaction.amount < 0;
                        const formatted = formatAmount(Math.abs(transaction.amount));

                        return (
                            <tr key={transaction.id} className={isMoneyIn ? "bg-success-25" : undefined}>
                                <th scope="row" className="max-w-[240px] px-3 sm:truncate py-3 sm:px-4 font-semibold text-gray-900">
                                    {transaction.name}
                                </th>
                                <td
                                    className={cn(
                                        "whitespace-nowrap px-3 py-3 sm:px-4 text-right font-semibold",
                                        isMoneyIn ? "text-success-700" : "text-gray-900"
                                    )}
                                >
                                    <span className="sr-only">{isMoneyIn ? "Money in: " : "Money out: "}</span>
                                    <span aria-hidden="true">{isMoneyIn ? "+" : "−"}</span>
                                    {formatted}
                                </td>
                                <td className="px-3 py-3 sm:px-4 max-md:hidden">
                                    <CategoryBadge
                                        category={transaction.pending ? "Processing" : "Success"}
                                        label={transaction.pending ? "Processing" : "Completed"}
                                    />
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 sm:px-4 text-gray-600">
                                    <time dateTime={transaction.date}>
                                        {dateFormatter.format(new Date(transaction.date))}
                                    </time>
                                </td>
                                <td className="px-3 py-3 sm:px-4 max-md:hidden">
                                    <CategoryBadge category={transaction.category} />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default TransactionsTable;
