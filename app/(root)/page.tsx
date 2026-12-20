import HeaderBox from "@/components/HeaderBox";
import RecentTransactions from "@/components/RecentTransactions";
import SpendingSummary from "@/components/SpendingSummary";
import TotalBalanceBox from "@/components/TotalBalanceBox";
import { getAccounts, getTotalBalance, isCashAccount } from "@/lib/data/accounts";
import { getRecentTransactions } from "@/lib/data/transactions";
import { getTransfers, transferToTransaction } from "@/lib/data/transfers";
import { summarizeSpending } from "@/lib/insights";
import { requireUser } from "@/lib/session";

const RECENT_COUNT = 5;

const Home = async () => {
    const user = await requireUser();
    const { accounts, isDemo } = await getAccounts(user.id);
    const [recent, transfers] = await Promise.all([getRecentTransactions(user.id, isDemo), getTransfers(user.id)]);
    const totalCurrentBalance = getTotalBalance(accounts);

    const combined = [...transfers.map(transferToTransaction), ...recent.transactions].sort((a, b) =>
        b.date.localeCompare(a.date)
    );
    const latest = combined.slice(0, RECENT_COUNT);
    // recent.transactions already covers the last 30 days; transfers never count as spending.
    const spending = summarizeSpending(recent.transactions);

    return (
        <section className="home">
            <div className="home-content">
                <header className="home-header">
                    <HeaderBox
                        type="greeting"
                        title="Welcome"
                        user={user.firstName}
                        subtext="Access and manage your account and transactions"
                    />
                    <TotalBalanceBox
                        accounts={accounts.filter(isCashAccount)}
                        totalBanks={accounts.length}
                        totalCurrentBalance={totalCurrentBalance}
                    />
                </header>

                <div className="grid grid-cols-1 items-start gap-8 2xl:grid-cols-[minmax(0,1fr)_340px]">
                    <RecentTransactions transactions={latest} status={recent.status} />
                    <SpendingSummary summary={spending} />
                </div>
            </div>
        </section>
    );
};

export default Home;
