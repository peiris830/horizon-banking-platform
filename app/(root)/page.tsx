import HeaderBox from "@/components/HeaderBox";
import RecentTransactions from "@/components/RecentTransactions";
import TotalBalanceBox from "@/components/TotalBalanceBox";
import { getAccounts, getTotalBalance, isCashAccount } from "@/lib/data/accounts";
import { getRecentTransactions } from "@/lib/data/transactions";
import { getTransfers, transferToTransaction } from "@/lib/data/transfers";
import { requireUser } from "@/lib/session";

const RECENT_COUNT = 5;

const Home = async () => {
    const user = await requireUser();
    const { accounts, isDemo } = await getAccounts(user.id);
    const [recent, transfers] = await Promise.all([getRecentTransactions(user.id, isDemo), getTransfers(user.id)]);
    const totalCurrentBalance = getTotalBalance(accounts);

    const latest = [...transfers.map(transferToTransaction), ...recent.transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, RECENT_COUNT);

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

                <RecentTransactions transactions={latest} status={recent.status} />
            </div>
        </section>
    );
};

export default Home;
