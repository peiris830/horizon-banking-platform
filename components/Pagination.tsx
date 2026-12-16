import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type PaginationProps = {
    page: number;
    totalPages: number;
    /** Builds the link for a given page, keeping the other query parameters. */
    hrefForPage: (page: number) => string;
};

const linkClass = "text-14 flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 font-semibold text-gray-700";

const Pagination = ({ page, totalPages, hrefForPage }: PaginationProps) => {
    if (totalPages <= 1) return null;

    const hasPrev = page > 1;
    const hasNext = page < totalPages;

    return (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
            {hasPrev ? (
                <Link href={hrefForPage(page - 1)} className={linkClass}>
                    <Image src="/icons/arrow-left.svg" width={16} height={16} alt="" />
                    Previous
                </Link>
            ) : (
                <span className={cn(linkClass, "opacity-40")} aria-disabled="true">
                    <Image src="/icons/arrow-left.svg" width={16} height={16} alt="" />
                    Previous
                </span>
            )}

            <p className="text-14 text-gray-700" aria-live="polite">
                Page {page} of {totalPages}
            </p>

            {hasNext ? (
                <Link href={hrefForPage(page + 1)} className={linkClass}>
                    Next
                    <Image src="/icons/arrow-right.svg" width={16} height={16} alt="" />
                </Link>
            ) : (
                <span className={cn(linkClass, "opacity-40")} aria-disabled="true">
                    Next
                    <Image src="/icons/arrow-right.svg" width={16} height={16} alt="" />
                </span>
            )}
        </nav>
    );
};

export default Pagination;
