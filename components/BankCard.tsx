import Image from "next/image";
import { formatAccountSubtype, formatAmount, isDebtAccount } from "@/lib/utils";

type BankCardProps = {
    account: Account;
    userName: string;
};

const BankCard = ({ account, userName }: BankCardProps) => {
    const isDebt = isDebtAccount(account);
    const balanceLabel = isDebt ? "owed" : "balance";

    return (
        <article
            className="bank-card"
            aria-label={`${account.name} ending in ${account.mask}, ${balanceLabel} ${formatAmount(account.currentBalance)}`}
        >
            <div className="bank-card_content">
                <div>
                    <h2 className="text-16 font-semibold text-white">{account.name}</h2>
                    <p className="font-ibm-plex-serif font-black text-white">
                        {formatAmount(account.currentBalance)}
                        {isDebt && <span className="text-12 font-inter font-normal"> owed</span>}
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex justify-between gap-2">
                        <p className="text-12 truncate font-semibold text-white">{userName}</p>
                        <p className="text-12 shrink-0 font-semibold text-white">{formatAccountSubtype(account.subtype)}</p>
                    </div>
                    <p className="text-14 font-semibold tracking-[1.1px] text-white">
                        <span aria-hidden="true">●●●● ●●●● ●●●● </span>
                        {account.mask}
                    </p>
                </div>
            </div>

            <div className="bank-card_icon">
                <Image src="/icons/Paypass.svg" width={20} height={24} alt="" />
            </div>

            <Image
                src="/icons/lines.png"
                width={316}
                height={190}
                alt=""
                className="absolute left-0 top-0"
            />
        </article>
    );
};

export default BankCard;
