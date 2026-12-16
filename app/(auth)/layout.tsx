import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function AuthLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // Signed-in users have no reason to see the sign-in or sign-up pages.
    if (await getCurrentUser()) redirect("/");

    return (
        <main className="flex min-h-screen w-full justify-between font-inter">
            {children}
            <div className="auth-asset">
                <div>
                    <Image
                        src="/icons/auth-image.svg"
                        alt="Auth image"
                        width={500}
                        height={500}
                    />
                </div>
            </div>
        </main>
    );
}
