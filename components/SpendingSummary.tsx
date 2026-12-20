import type { SpendingSummary as Summary } from "@/lib/insights";
import { formatAmount } from "@/lib/utils";

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });

// Two headline numbers and one bar per category. A single series, so one hue
// and no legend: every bar is labelled with its category and amount in text.
const SpendingSummary = ({ summary }: { summary: Summary }) => (
    <section aria-labelledby="spending-summary" className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5 shadow-chart">
        <div className="flex items-baseline justify-between gap-4">
            <h2 id="spending-summary" className="header-2">
                Spending
            </h2>
            <p className="text-12 text-gray-500">Last 30 days</p>
        </div>

        <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-gray-25 p-3">
                <dt className="text-12 text-gray-600">Money in</dt>
                <dd className="text-20 font-semibold text-gray-900">{formatAmount(summary.moneyIn)}</dd>
            </div>
            <div className="rounded-lg bg-gray-25 p-3">
                <dt className="text-12 text-gray-600">Money out</dt>
                <dd className="text-20 font-semibold text-gray-900">{formatAmount(summary.moneyOut)}</dd>
            </div>
        </dl>

        {summary.categories.length === 0 ? (
            <p className="text-14 text-gray-600">No spending in this period.</p>
        ) : (
            <ul className="flex flex-col gap-3" aria-label="Spending by category">
                {summary.categories.map((category) => (
                    <li key={category.name} className="flex flex-col gap-1.5">
                        <div className="text-14 flex justify-between gap-3">
                            <span className="truncate text-gray-700">{category.name}</span>
                            <span className="shrink-0 font-semibold text-gray-900">
                                {formatAmount(category.amount)}{" "}
                                <span className="font-normal text-gray-500">({percent.format(category.share)})</span>
                            </span>
                        </div>
                        <div aria-hidden="true" className="h-2 w-full rounded bg-gray-100">
                            <div
                                className="h-2 rounded bg-bankGradient"
                                style={{ width: `${Math.max(category.share * 100, 2)}%` }}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        )}
        <p className="text-12 text-gray-500">Transfers and card or loan payments aren&apos;t counted as spending.</p>
    </section>
);

export default SpendingSummary;
