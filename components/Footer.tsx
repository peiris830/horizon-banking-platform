'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { CurrentUser } from "@/lib/session";

const Footer = ({ user, type = "desktop" }: { user: CurrentUser | null; type?: "desktop" | "mobile" }) => {
    const router = useRouter();
    const [signingOut, setSigningOut] = useState(false);
    const isDesktop = type === "desktop";

    if (!user) {
        return (
            <footer className="footer">
                <Link href="/sign-in" className="form-link">Sign in</Link>
            </footer>
        );
    }

    const handleSignOut = async () => {
        setSigningOut(true);
        await authClient.signOut();
        router.push("/sign-in");
        router.refresh();
    };

    return (
        <footer className="footer">
            <div className={isDesktop ? "flex size-10 items-center justify-center rounded-full bg-gray-200 max-xl:hidden" : "flex size-10 items-center justify-center rounded-full bg-gray-200"}>
                <p className="text-20 font-bold text-gray-700">{user.firstName.charAt(0).toUpperCase()}</p>
            </div>

            <div className={isDesktop ? "flex flex-1 flex-col justify-center max-xl:hidden" : "flex flex-1 flex-col justify-center"}>
                <p className="text-14 truncate font-semibold text-gray-700">{user.name}</p>
                <p className="text-14 truncate font-normal text-gray-600">{user.email}</p>
            </div>

            <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                aria-label="Sign out"
                className="relative size-5 shrink-0 cursor-pointer disabled:opacity-50"
            >
                <Image src="/icons/logout.svg" fill alt="" />
            </button>
        </footer>
    );
};

export default Footer;
