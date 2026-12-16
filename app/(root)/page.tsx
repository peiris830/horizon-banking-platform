import React from 'react';
import HeaderBox from "@/components/HeaderBox";
import TotalBalanceBox from "@/components/TotalBalanceBox";
import { getAccounts, getTotalBalance, isCashAccount } from "@/lib/data/accounts";
import { requireUser } from "@/lib/session";

const Home = async () => {
    const user = await requireUser();
    const { accounts } = await getAccounts(user.id);
    const totalCurrentBalance = getTotalBalance(accounts);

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
            </div>
        </section>
    );
};

export default Home;