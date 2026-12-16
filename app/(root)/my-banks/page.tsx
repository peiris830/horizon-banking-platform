import Image from "next/image";
import HeaderBox from "@/components/HeaderBox";
import BankCard from "@/components/BankCard";
import PlaidLink from "@/components/PlaidLink";
import { requireUser } from "@/lib/session";
import { getAccounts, getTotalBalance } from "@/lib/data/accounts";
import { formatAmount } from "@/lib/utils";

const MyBanks = async () => {
    const user = await requireUser();
    const accounts = await getAccounts(user.id);
    const totalBalance = getTotalBalance(accounts);

    return (
        <section className="flex w-full flex-col gap-8 overflow-y-auto px-5 py-7 sm:px-8 lg:py-12">
            <HeaderBox
                title="My Bank Accounts"
                subtext="Effortlessly manage your banking activities."
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-14 w-fit rounded-lg bg-blue-25 px-3 py-2 text-blue-700">
                    Demo data: these accounts are examples until you connect a bank.
                </p>
                <PlaidLink />
            </div>

            {accounts.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center">
                    <Image src="/icons/connect-bank.svg" width={40} height={40} alt="" />
                    <h2 className="header-2">No bank accounts yet</h2>
                    <p className="text-14 max-w-sm text-gray-600">
                        Connect a bank to see your accounts and balances here.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="header-2">Your accounts</h2>
                        <p className="text-14 text-gray-600">
                            {accounts.length} {accounts.length === 1 ? "account" : "accounts"} ·{" "}
                            <span className="font-semibold text-gray-900">{formatAmount(totalBalance)}</span> in checking and savings
                        </p>
                    </div>

                    <ul className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 sm:justify-items-start 2xl:grid-cols-3">
                        {accounts.map((account) => (
                            <li key={account.id} className="w-full max-w-[320px]">
                                <BankCard account={account} userName={user.name} />
                                <dl className="text-14 mt-3 grid grid-cols-2 gap-x-4 gap-y-1 px-1">
                                    <dt className="text-gray-600">{account.type === "credit" ? "Amount owed" : "Current balance"}</dt>
                                    <dd className="text-right font-semibold text-gray-900">{formatAmount(account.currentBalance)}</dd>
                                    <dt className="text-gray-600">{account.type === "credit" ? "Available credit" : "Available"}</dt>
                                    <dd className="text-right font-semibold text-gray-900">{formatAmount(account.availableBalance)}</dd>
                                    <dt className="text-gray-600">Type</dt>
                                    <dd className="text-right capitalize text-gray-900">{account.type}</dd>
                                </dl>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
};

export default MyBanks;
