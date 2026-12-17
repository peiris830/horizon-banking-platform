import BankCard from "@/components/BankCard";
import { formatAmount } from "@/lib/utils";

// Decorative preview of the dashboard beside the sign-in and sign-up forms.
// Example data only: nothing here belongs to a real person or bank.
const sampleAccount: Account = {
    id: "showcase",
    availableBalance: 4280.5,
    currentBalance: 4280.5,
    officialName: "Everyday Checking",
    mask: "4821",
    institutionId: "showcase",
    name: "Everyday Checking",
    type: "depository",
    subtype: "checking",
    bankItemId: "demo",
    institutionName: "Horizon Demo Bank",
};

const sampleActivity = [
    { name: "Payroll deposit", amount: 2150 },
    { name: "Grocery store", amount: -64.2 },
    { name: "Transfer to Savings", amount: -300 },
];

const AuthShowcase = () => (
    <div aria-hidden="true" className="flex w-full max-w-[420px] flex-col gap-6 px-8">
        <div className="flex flex-col gap-2">
            <p className="text-30 font-ibm-plex-serif font-bold text-gray-900">All your accounts, one view.</p>
            <p className="text-16 text-gray-600">Link a bank, track spending and send money, in one dashboard.</p>
        </div>

        <BankCard account={sampleAccount} userName="Alex Morgan" />

        <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-chart">
            <div className="flex items-baseline justify-between">
                <p className="text-14 font-semibold text-gray-900">Recent activity</p>
                <p className="text-12 text-gray-500">This week</p>
            </div>
            <ul className="flex flex-col gap-2.5">
                {sampleActivity.map((item) => (
                    <li key={item.name} className="text-14 flex justify-between gap-4">
                        <span className="text-gray-700">{item.name}</span>
                        <span className={item.amount > 0 ? "font-semibold text-success-700" : "font-semibold text-gray-900"}>
                            {item.amount > 0 ? "+" : "−"}
                            {formatAmount(Math.abs(item.amount))}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    </div>
);

export default AuthShowcase;
