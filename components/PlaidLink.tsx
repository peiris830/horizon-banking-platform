"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePlaidLink } from "react-plaid-link";
import { createLinkToken, exchangePublicToken } from "@/lib/actions/plaid";
import { cn } from "@/lib/utils";

type PlaidLinkProps = {
    label?: string;
    className?: string;
};

// Opens Plaid's bank-login window. In sandbox, sign in with user_good / pass_good.
const PlaidLink = ({ label = "Connect a bank", className }: PlaidLinkProps) => {
    const router = useRouter();
    const [linkToken, setLinkToken] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        createLinkToken().then((result) => {
            if (cancelled) return;
            if ("linkToken" in result) setLinkToken(result.linkToken);
            else setError(result.error);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    const onSuccess = useCallback(
        async (publicToken: string | null) => {
            if (!publicToken) return;
            setSaving(true);
            setError(null);
            const result = await exchangePublicToken(publicToken);
            setSaving(false);
            if (result.ok) router.refresh();
            else setError(result.error);
        },
        [router]
    );

    const { open, ready } = usePlaidLink({ token: linkToken, onSuccess });

    return (
        <div className="flex flex-col gap-2">
            <button
                type="button"
                onClick={() => open()}
                disabled={!ready || saving}
                className={cn("plaidlink-primary w-fit px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-60", className)}
            >
                {saving ? "Connecting…" : label}
            </button>
            {error && (
                <p role="alert" className="text-14 text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
};

export default PlaidLink;
