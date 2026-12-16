import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth";

// Calls go through /api/auth, so Better Auth's rate limits apply to them.
export const authClient = createAuthClient({
    plugins: [inferAdditionalFields<typeof auth>()],
});
