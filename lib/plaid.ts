import "server-only";
import { Plaid, PlaidClient, PlaidEnvironment, PlaidError } from "plaid";

// Created on first use rather than at import time, so the app still builds
// (e.g. in CI) without Plaid credentials. Calls fail with a clear message instead.
let client: PlaidClient | undefined;

const environments = {
    sandbox: PlaidEnvironment.Sandbox,
    production: PlaidEnvironment.Production,
} as const;

export const getPlaidClient = () => {
    if (client) return client;

    const clientId = process.env.PLAID_CLIENT_ID;
    const secret = process.env.PLAID_SECRET;
    const envName = process.env.PLAID_ENV ?? "sandbox";

    if (!clientId || !secret) {
        throw new Error("PLAID_CLIENT_ID and PLAID_SECRET must be set. See .env.example.");
    }
    if (!(envName in environments)) {
        throw new Error(`PLAID_ENV must be one of: ${Object.keys(environments).join(", ")}`);
    }

    client = new PlaidClient({
        environment: environments[envName as keyof typeof environments],
        clientId,
        secret,
    });
    return client;
};

export const PLAID_PRODUCTS: Plaid.Products[] = [Plaid.Products.Transactions];
export const PLAID_COUNTRY_CODES: Plaid.CountryCode[] = [Plaid.CountryCode.Us];

/** Plaid's error code (e.g. "PRODUCT_NOT_READY") from a failed API call, if it is one. */
export const getPlaidErrorCode = (error: unknown): string | undefined => {
    if (!(error instanceof PlaidError)) return undefined;
    const body = error.body as { error_code?: unknown } | null | undefined;
    return typeof body?.error_code === "string" ? body.error_code : undefined;
};
