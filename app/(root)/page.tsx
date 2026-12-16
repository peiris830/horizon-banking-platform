import React from 'react';
import HeaderBox from "@/components/HeaderBox";
import TotalBalanceBox from "@/components/TotalBalanceBox";
import { mockAccounts } from "@/constants/mockData";

const Home = () => {
    const loggedIn = { firstName: 'Tharusha' };
    const accounts = mockAccounts;
    const totalCurrentBalance = accounts.reduce(
        (total, account) => total + account.currentBalance,
        0
    );

    return (
        <section className="home">
            <div className="home-content">
                <header className="home-header">
                    <HeaderBox
                        type="greeting"
                        title="Welcome"
                        user={loggedIn?.firstName || 'Guest'}
                        subtext="Access and manage your account and transactions"
                    />
                    <TotalBalanceBox
                        accounts={accounts}
                        totalBanks={accounts.length}
                        totalCurrentBalance={totalCurrentBalance}
                    />
                </header>
            </div>
        </section>
    );
};

export default Home;