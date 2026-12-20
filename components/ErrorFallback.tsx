"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorFallbackProps = { error: unknown; retry: () => void };

// Shared by the error pages: a short explanation, a retry and a way home.
const ErrorFallback = ({ error, retry }: ErrorFallbackProps) => {
    useEffect(() => {
        console.error(error);
    }, [error]);

    const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : undefined;

    return (
        <section className="flex w-full flex-col items-start gap-4 px-5 py-7 sm:px-8 lg:py-12">
            <h1 className="text-24 lg:text-30 font-semibold text-gray-900">Something went wrong</h1>
            <p className="text-16 max-w-lg text-gray-600">
                We couldn&apos;t load this page. This is usually temporary: try again in a moment.
            </p>
            <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => retry()} className="form-btn px-5 py-2.5">
                    Try again
                </button>
                <Link
                    href="/"
                    className="text-16 rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
                >
                    Go to Home
                </Link>
            </div>
            {digest && <p className="text-12 text-gray-500">Error reference: {digest}</p>}
        </section>
    );
};

export default ErrorFallback;
