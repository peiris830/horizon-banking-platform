import Image from "next/image";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import { requireUser } from "@/lib/session";

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const user = await requireUser();

    return (
        <main className="flex h-screen w-full font-inter">
            <Sidebar user={user} />

            <div className="flex size-full flex-col">
                <div className="root-layout">
                    <Image src="/icons/logo.svg" width={30} height={30} alt="Horizon logo" />
                    <MobileNav user={user} />
                </div>
                {children}
            </div>
        </main>
    );
}
