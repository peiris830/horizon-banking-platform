import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Cached per request, so layouts and pages can both call it without extra DB queries.
export const getCurrentUser = cache(async () => {
    const session = await auth.api.getSession({ headers: await headers() });
    return session?.user ?? null;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

// Use in every signed-in page and layout. Pages can render in parallel with
// layouts, so each one checks for itself instead of relying on the layout.
export const requireUser = async (): Promise<CurrentUser> => {
    const user = await getCurrentUser();
    if (!user) redirect("/sign-in");
    return user;
};
