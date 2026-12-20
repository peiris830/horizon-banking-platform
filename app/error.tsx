"use client"; // Error boundaries must be Client Components

import ErrorFallback from "@/components/ErrorFallback";

// Catches failures outside the signed-in pages, including in their shared layouts
// (e.g. when the session can't be checked because the database is down).
export default function Error(props: { error: unknown; retry: () => void }) {
    return (
        <main className="flex min-h-screen items-center justify-center font-inter">
            <ErrorFallback {...props} />
        </main>
    );
}
