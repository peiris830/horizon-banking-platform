import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { signUpServerSchema } from "@/lib/validation/auth";

// Production uses BETTER_AUTH_URL. Vercel preview deployments each get their own
// address, which Vercel provides in VERCEL_URL (without the https:// prefix).
const baseURL =
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

export const auth = betterAuth({
    baseURL,
    database: drizzleAdapter(db, { provider: "pg", schema }),

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 12,
        maxPasswordLength: 128,
    },

    user: {
        additionalFields: {
            firstName: { type: "string", required: true, input: true },
            lastName: { type: "string", required: true, input: true },
        },
    },

    // Rate limits are stored in Postgres so they hold across serverless instances.
    rateLimit: {
        enabled: true,
        storage: "database",
        window: 60,
        max: 100,
        customRules: {
            "/sign-in/email": { window: 60, max: 5 },
            "/sign-up/email": { window: 60, max: 3 },
        },
    },

    hooks: {
        // Re-check the sign-up form rules on the server; never trust client validation alone.
        before: createAuthMiddleware(async (ctx) => {
            if (ctx.path !== "/sign-up/email") return;

            const parsed = signUpServerSchema.safeParse(ctx.body);
            if (!parsed.success) {
                throw new APIError("BAD_REQUEST", {
                    message: parsed.error.issues[0]?.message ?? "Invalid sign-up details",
                });
            }
        }),
    },

    // Lets server code (e.g. server actions) set auth cookies in Next.js.
    plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
