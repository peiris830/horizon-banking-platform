import HeaderBox from "@/components/HeaderBox";
import { requireUser } from "@/lib/session";

const Transfer = async () => {
    await requireUser();

    return (
        <section className="flex w-full flex-col gap-8 px-5 py-7 sm:px-8 lg:py-12">
            <HeaderBox
                title="Payment Transfer"
                subtext="Please provide any specific details or notes related to the payment transfer."
            />
            <p className="text-14 text-gray-600">Coming soon.</p>
        </section>
    );
};

export default Transfer;
