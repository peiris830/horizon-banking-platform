import HeaderBox from "@/components/HeaderBox";
import TransferForm, { type SourceAccountOption } from "@/components/TransferForm";
import TransferHistory from "@/components/TransferHistory";
import { getAccounts, isCashAccount } from "@/lib/data/accounts";
import { getSentFromAccountCents, getTransfers } from "@/lib/data/transfers";
import { requireUser } from "@/lib/session";

const Transfer = async () => {
    const user = await requireUser();
    const [{ accounts }, transfers] = await Promise.all([getAccounts(user.id), getTransfers(user.id)]);

    // Bank balances don't change for simulated transfers, so show what's left after them.
    const sourceAccounts: SourceAccountOption[] = await Promise.all(
        accounts.filter(isCashAccount).map(async (account) => {
            const sentCents = await getSentFromAccountCents(user.id, account.id);
            return {
                id: account.id,
                name: account.name,
                mask: account.mask,
                availableToSend: Math.max(Math.round(account.availableBalance * 100) - sentCents, 0) / 100,
            };
        })
    );

    return (
        <section className="flex w-full flex-col gap-8 overflow-y-auto px-5 py-7 sm:px-8 lg:py-12">
            <HeaderBox title="Transfer Funds" subtext="Send money to another Horizon user." />

            <p className="text-14 w-fit max-w-3xl rounded-lg bg-blue-25 px-3 py-2 text-blue-700">
                Simulated transfers: no real money moves and bank balances don&apos;t change. Horizon keeps a record of
                each transfer and takes it off what you can send.
            </p>

            {sourceAccounts.length === 0 ? (
                <p className="text-14 text-gray-600">Connect a bank with a checking or savings account to send money.</p>
            ) : (
                <TransferForm accounts={sourceAccounts} />
            )}

            <TransferHistory transfers={transfers} />
        </section>
    );
};

export default Transfer;
