import type { TransferRecord } from "@/lib/data/transfers";
import { cn, formatAmount } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

const TransferHistory = ({ transfers }: { transfers: TransferRecord[] }) => (
    <section aria-labelledby="transfer-history" className="flex flex-col gap-3">
        <h2 id="transfer-history" className="header-2">
            Recent transfers
        </h2>
        {transfers.length === 0 ? (
            <p className="text-14 text-gray-600">No transfers yet.</p>
        ) : (
            <ul className="flex max-w-3xl flex-col divide-y divide-gray-200 rounded-xl border border-gray-200">
                {transfers.map((item) => {
                    const sent = item.direction === "sent";
                    return (
                        <li key={item.id} className="flex items-center justify-between gap-4 px-4 py-3">
                            <div className="min-w-0">
                                <p className="text-16 truncate font-semibold text-gray-900">
                                    {sent ? `To ${item.counterpartyName}` : `From ${item.counterpartyName}`}
                                </p>
                                <p className="text-14 truncate text-gray-600">
                                    {sent ? "From" : "Into"} {item.accountName} · {dateFormat.format(item.createdAt)}
                                    {item.note ? ` · ${item.note}` : ""}
                                </p>
                            </div>
                            <p className={cn("text-16 shrink-0 font-semibold", sent ? "text-gray-900" : "text-success-700")}>
                                <span className="sr-only">{sent ? "Sent " : "Received "}</span>
                                <span aria-hidden="true">{sent ? "−" : "+"}</span>
                                {formatAmount(item.amount)}
                            </p>
                        </li>
                    );
                })}
            </ul>
        )}
    </section>
);

export default TransferHistory;
