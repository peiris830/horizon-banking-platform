"use client"; // Error boundaries must be Client Components

import ErrorFallback from "@/components/ErrorFallback";

// Shown when a signed-in page fails, e.g. Plaid or the database is unreachable.
// The sidebar stays, so the rest of the app is still one click away.
export default function Error(props: { error: unknown; retry: () => void }) {
    return <ErrorFallback {...props} />;
}
