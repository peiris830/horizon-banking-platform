import Image from "next/image";
import HeaderBox from "@/components/HeaderBox";
import BankCard from "@/components/BankCard";
import PlaidLink from "@/components/PlaidLink";
import DisconnectBankButton from "@/components/DisconnectBankButton";
import { requireUser } from "@/lib/session";
import { getAccounts, getBankConnections, getTotalBalance } from "@/lib/data/accounts";
import { formatAccountSubtype, formatAmount, isDebtAccount } from "@/lib/utils";

const MyBanks = async () => {
    const user = await requireUser();
    const { accounts, isDemo, unavailableBanks } = await getAccounts(user.id);
    // Only the id and name go to the page: access tokens stay on the server.
    const banks = (await getBankConnections(user.id)).map(({ id, institutionName }) => ({ id, institutionName }));
    const totalBalance = getTotalBalance(accounts);

    return (
        <section className="flex w-full flex-col gap-8 overflow-y-auto px-5 py-7 sm:px-8 lg:py-12">
            <HeaderBox
                title="My Bank Accounts"
                subtext="Effortlessly manage your banking activities."
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
                {isDemo ? (
                    <p className="text-14 w-fit rounded-lg bg-blue-25 px-3 py-2 text-blue-700">
                        Demo data: these accounts are examples until you connect a bank.
                    </p>
                ) : (
                    <p className="text-14 text-gray-600">Sandbox data from Plaid. No real money is involved.</p>
                )}
                <PlaidLink label={isDemo ? "Connect a bank" : "Connect another bank"} />
            </div>

            {unavailableBanks.length > 0 && (
                <p role="status" className="text-14 w-fit rounded-lg bg-[#FEF3F2] px-3 py-2 text-[#B42318]">
                    Couldn&apos;t load accounts from {unavailableBanks.join(", ")} right now. Please try again later.
                </p>
            )}

            {banks.length > 0 && (
                <section aria-labelledby="connected-banks" className="flex flex-col gap-3">
                    <h2 id="connected-banks" className="header-2">Connected banks</h2>
                    <ul className="flex flex-col divide-y divide-gray-200 rounded-xl border border-gray-200">
                        {banks.map((bank) => {
                            const count = accounts.filter((account) => account.bankItemId === bank.id).length;
                            return (
                                <li key={bank.id} className="flex items-center justify-between gap-4 px-4 py-3">
                                    <div>
                                        <p className="text-16 font-semibold text-gray-900">{bank.institutionName}</p>
                                        <p className="text-14 text-gray-600">
                                            {count} {count === 1 ? "account" : "accounts"}
                                        </p>
                                    </div>
                                    <DisconnectBankButton bankItemId={bank.id} institutionName={bank.institutionName} />
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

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
                            <span className="font-semibold text-gray-900">{formatAmount(totalBalance)}</span> in cash accounts
                        </p>
                    </div>

                    <ul className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 sm:justify-items-start 2xl:grid-cols-3">
                        {accounts.map((account) => (
                            <li key={account.id} className="w-full max-w-[320px]">
                                <BankCard account={account} userName={user.name} />
                                <dl className="text-14 mt-3 grid grid-cols-2 gap-x-4 gap-y-1 px-1">
                                    <dt className="text-gray-600">{isDebtAccount(account) ? "Amount owed" : "Current balance"}</dt>
                                    <dd className="text-right font-semibold text-gray-900">{formatAmount(account.currentBalance)}</dd>
                                    {(account.type === "depository" || account.type === "credit") && (
                                        <>
                                            <dt className="text-gray-600">{account.type === "credit" ? "Available credit" : "Available"}</dt>
                                            <dd className="text-right font-semibold text-gray-900">{formatAmount(account.availableBalance)}</dd>
                                        </>
                                    )}
                                    <dt className="text-gray-600">Bank</dt>
                                    <dd className="truncate text-right text-gray-900">{account.institutionName}</dd>
                                    <dt className="text-gray-600">Type</dt>
                                    <dd className="text-right text-gray-900">{formatAccountSubtype(account.subtype)}</dd>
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
