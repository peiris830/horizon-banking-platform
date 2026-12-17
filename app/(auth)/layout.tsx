import { redirect } from "next/navigation";
import AuthShowcase from "@/components/AuthShowcase";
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
            <div className="auth-asset !justify-center">
                <AuthShowcase />
            </div>
        </main>
    );
}
