"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormInput from "@/components/FormInput";
import { createTransfer } from "@/lib/actions/transfer";
import { cn, formatAmount } from "@/lib/utils";
import { dollarsToCents, transferSchema, type TransferFormValues } from "@/lib/validation/transfer";

export type SourceAccountOption = {
    id: string;
    name: string;
    mask: string;
    availableToSend: number;
};

type TransferFormProps = {
    accounts: SourceAccountOption[];
};

const TransferForm = ({ accounts }: TransferFormProps) => {
    const router = useRouter();
    const [step, setStep] = useState<"edit" | "review">("edit");
    // One key per transfer: resubmitting the same review can't send twice.
    const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
    const [formError, setFormError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    const form = useForm<TransferFormValues>({
        resolver: zodResolver(transferSchema),
        defaultValues: { sourceAccountId: accounts[0]?.id ?? "", recipientEmail: "", amount: "", note: "" },
    });
    const { register, handleSubmit, formState, getValues, setError, reset } = form;
    const values = getValues();
    const source = accounts.find((account) => account.id === values.sourceAccountId);

    const onReview = handleSubmit(() => {
        setFormError(null);
        setSuccess(null);
        setStep("review");
    });

    const onConfirm = () => {
        setFormError(null);
        startTransition(async () => {
            const result = await createTransfer({ ...getValues(), idempotencyKey });
            if (result.ok) {
                setSuccess(result.message);
                reset({ sourceAccountId: getValues("sourceAccountId"), recipientEmail: "", amount: "", note: "" });
                setIdempotencyKey(crypto.randomUUID());
                setStep("edit");
                router.refresh();
                return;
            }
            setStep("edit");
            if (result.field) setError(result.field, { message: result.error }, { shouldFocus: true });
            else setFormError(result.error);
        });
    };

    if (step === "review") {
        const cents = dollarsToCents(values.amount) ?? 0;
        return (
            <section aria-labelledby="review-heading" className="flex max-w-xl flex-col gap-6">
                <h2 id="review-heading" className="header-2">
                    Review your transfer
                </h2>
                <dl className="text-14 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-xl border border-gray-200 p-5">
                    <dt className="text-gray-600">From</dt>
                    <dd className="text-right font-semibold text-gray-900">
                        {source?.name} ●●●● {source?.mask}
                    </dd>
                    <dt className="text-gray-600">To</dt>
                    <dd className="break-all text-right font-semibold text-gray-900">{values.recipientEmail}</dd>
                    <dt className="text-gray-600">Amount</dt>
                    <dd className="text-right text-18 font-bold text-gray-900">{formatAmount(cents / 100)}</dd>
                    {values.note && (
                        <>
                            <dt className="text-gray-600">Note</dt>
                            <dd className="break-words text-right text-gray-900">{values.note}</dd>
                        </>
                    )}
                </dl>
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={pending}
                        className="form-btn px-5 py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {pending ? "Sending…" : "Confirm transfer"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setStep("edit")}
                        disabled={pending}
                        className="text-16 rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
                    >
                        Back
                    </button>
                </div>
            </section>
        );
    }

    const selectError = formState.errors.sourceAccountId;

    return (
        <form onSubmit={onReview} noValidate className="flex max-w-xl flex-col gap-5">
            {success && (
                <p role="status" className="text-14 w-fit rounded-lg bg-success-25 px-3 py-2 text-success-700">
                    {success}
                </p>
            )}
            {formError && (
                <p role="alert" className="text-14 text-red-600">
                    {formError}
                </p>
            )}

            <div className="form-item">
                <label htmlFor="sourceAccountId" className="form-label">
                    From account <span className="font-normal text-gray-600">(amount available to send)</span>
                </label>
                <select
                    id="sourceAccountId"
                    className={cn("input-class w-full px-3.5 py-2.5", { "!border-red-500": selectError })}
                    aria-invalid={selectError ? true : undefined}
                    aria-describedby={selectError ? "sourceAccountId-error" : "sourceAccountId-hint"}
                    {...register("sourceAccountId")}
                >
                    {accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                            {account.name} ({account.mask}) · {formatAmount(account.availableToSend)}
                        </option>
                    ))}
                </select>
                {selectError?.message ? (
                    <p id="sourceAccountId-error" className="form-message">
                        {selectError.message}
                    </p>
                ) : (
                    <p id="sourceAccountId-hint" className="text-12 text-gray-600">
                        Only checking and savings accounts can send money.
                    </p>
                )}
            </div>

            <FormInput
                label="Recipient's email"
                type="email"
                autoComplete="off"
                placeholder="name@example.com"
                registration={register("recipientEmail")}
                error={formState.errors.recipientEmail}
            />
            <FormInput
                label="Amount (USD)"
                inputMode="decimal"
                placeholder="0.00"
                registration={register("amount")}
                error={formState.errors.amount}
            />
            <FormInput
                label="Note (optional)"
                placeholder="What's it for?"
                maxLength={140}
                registration={register("note")}
                error={formState.errors.note}
            />

            <button type="submit" className="form-btn w-fit px-5 py-2.5">
                Review transfer
            </button>
        </form>
    );
};

export default TransferForm;
