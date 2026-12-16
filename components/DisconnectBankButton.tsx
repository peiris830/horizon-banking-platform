"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { disconnectBank } from "@/lib/actions/plaid";

type DisconnectBankButtonProps = {
    bankItemId: string;
    institutionName: string;
};

const DisconnectBankButton = ({ bankItemId, institutionName }: DisconnectBankButtonProps) => {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const onClick = () => {
        if (!window.confirm(`Disconnect ${institutionName}? Its accounts and transactions will no longer appear here.`)) return;
        setError(null);
        startTransition(async () => {
            const result = await disconnectBank(bankItemId);
            if (result.ok) router.refresh();
            else setError(result.error);
        });
    };

    return (
        <div className="flex flex-col items-end gap-1">
            <button
                type="button"
                onClick={onClick}
                disabled={pending}
                aria-label={`Disconnect ${institutionName}`}
                className="text-14 rounded-lg border border-gray-300 px-3 py-1.5 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
            >
                {pending ? "Disconnecting…" : "Disconnect"}
            </button>
            {error && (
                <p role="alert" className="text-12 text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
};

export default DisconnectBankButton;
