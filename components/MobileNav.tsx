'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sidebarLinks } from "@/constants";
import { cn } from "@/lib/utils";
import Footer from "@/components/Footer";
import type { CurrentUser } from "@/lib/session";

const MobileNav = ({ user }: { user: CurrentUser | null }) => {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    // Close on Escape.
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    return (
        <section>
            <button
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen((value) => !value)}
                className="cursor-pointer"
            >
                <Image src="/icons/hamburger.svg" width={30} height={30} alt="" />
            </button>

            {open && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-[rgba(0,0,0,0.4)]"
                        aria-hidden="true"
                        onClick={() => setOpen(false)}
                    />
                    <div
                        id="mobile-nav"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Navigation"
                        className="fixed left-0 top-0 z-50 h-full w-72 bg-white p-4 shadow-xl"
                    >
                        <Link href="/" onClick={() => setOpen(false)} className="flex cursor-pointer items-center gap-1 px-4">
                            <Image src="/icons/logo.svg" width={34} height={34} alt="Horizon logo" />
                            <h1 className="text-26 font-ibm-plex-serif font-bold text-black-1">Horizon</h1>
                        </Link>

                        <div className="mobilenav-sheet">
                            <nav className="flex h-full flex-col gap-6 pt-16 text-white">
                                {sidebarLinks.map((item) => {
                                    const isActive =
                                        pathname === item.route || pathname.startsWith(`${item.route}/`);

                                    return (
                                        <Link
                                            href={item.route}
                                            key={item.label}
                                            aria-current={isActive ? "page" : undefined}
                                            onClick={() => setOpen(false)}
                                            className={cn("mobilenav-sheet_close w-full", {
                                                "bg-bank-gradient": isActive,
                                            })}
                                        >
                                            <Image
                                                src={item.imgURL}
                                                alt=""
                                                width={20}
                                                height={20}
                                                className={cn({ "brightness-[3] invert-0": isActive })}
                                            />
                                            <p className={cn("text-16 font-semibold text-black-2", {
                                                "text-white": isActive,
                                            })}>
                                                {item.label}
                                            </p>
                                        </Link>
                                    );
                                })}
                            </nav>
                            <Footer user={user} type="mobile" />
                        </div>
                    </div>
                </>
            )}
        </section>
    );
};

export default MobileNav;
