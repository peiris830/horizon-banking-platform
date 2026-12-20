"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { and, count, gt, like, lt } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { DEMO_EMAIL_DOMAIN, DEMO_LIFETIME_HOURS, DEMO_USERS_PER_HOUR } from "@/lib/demo";

export type DemoResult = { ok: true } | { ok: false; error: string };

const demoEmailPattern = `%@${DEMO_EMAIL_DOMAIN}`;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);

/**
 * Creates a throwaway account and signs the visitor in. It has no linked bank,
 * so the dashboard shows the example data. Expired demo accounts are removed
 * here too; deleting a user also deletes their sessions, banks and transfers.
 */
export const startDemo = async (): Promise<DemoResult> => {
    try {
        await db.delete(user).where(and(like(user.email, demoEmailPattern), lt(user.createdAt, hoursAgo(DEMO_LIFETIME_HOURS))));

        const [recent] = await db
            .select({ total: count() })
            .from(user)
            .where(and(like(user.email, demoEmailPattern), gt(user.createdAt, hoursAgo(1))));
        if ((recent?.total ?? 0) >= DEMO_USERS_PER_HOUR) {
            return { ok: false, error: "The demo is busy right now. Please try again later." };
        }

        // signUpEmail creates the user and, through the nextCookies plugin, sets the session cookie.
        await auth.api.signUpEmail({
            body: {
                name: "Demo User",
                firstName: "Demo",
                lastName: "User",
                email: `demo-${randomUUID()}@${DEMO_EMAIL_DOMAIN}`,
                password: randomBytes(24).toString("base64url"),
            },
        });
        return { ok: true };
    } catch (error) {
        console.error("Could not start a demo session", error);
        return { ok: false, error: "Couldn't start the demo. Please try again." };
    }
};
