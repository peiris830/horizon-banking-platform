'use client';

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sidebarLinks } from "@/constants";
import { cn } from "@/lib/utils";
import Footer from "@/components/Footer";
import type { CurrentUser } from "@/lib/session";

const Sidebar = ({ user }: { user: CurrentUser | null }) => {
    const pathname = usePathname();

    return (
        <section className="sidebar">
            <nav className="flex flex-col gap-4">
                <Link href="/" className="mb-12 flex cursor-pointer items-center gap-2">
                    <Image
                        src="/icons/logo.svg"
                        width={34}
                        height={34}
                        alt="Horizon logo"
                        className="size-[24px] max-xl:size-14"
                    />
                    <h1 className="sidebar-logo">Horizon</h1>
                </Link>

                {sidebarLinks.map((item) => {
                    const isActive =
                        pathname === item.route || pathname.startsWith(`${item.route}/`);

                    return (
                        <Link
                            href={item.route}
                            key={item.label}
                            aria-current={isActive ? "page" : undefined}
                            className={cn("sidebar-link", { "bg-bank-gradient": isActive })}
                        >
                            <div className="relative size-6">
                                <Image
                                    src={item.imgURL}
                                    alt=""
                                    fill
                                    className={cn({ "brightness-[3] invert-0": isActive })}
                                />
                            </div>
                            <p className={cn("sidebar-label", { "!text-white": isActive })}>
                                {item.label}
                            </p>
                        </Link>
                    );
                })}
            </nav>

            <Footer user={user} />
        </section>
    );
};

export default Sidebar;
