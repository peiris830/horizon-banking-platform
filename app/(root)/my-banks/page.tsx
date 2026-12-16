import HeaderBox from "@/components/HeaderBox";
import { requireUser } from "@/lib/session";

const MyBanks = async () => {
    await requireUser();

    return (
        <section className="flex w-full flex-col gap-8 px-5 py-7 sm:px-8 lg:py-12">
            <HeaderBox
                title="My Bank Accounts"
                subtext="Effortlessly manage your banking activities."
            />
            <p className="text-14 text-gray-600">Coming soon.</p>
        </section>
    );
};

export default MyBanks;
