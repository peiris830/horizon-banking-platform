import { z } from "zod";

export const MAX_TRANSFER_DOLLARS = 10_000;

/** "12.5" -> 1250. Returns null for anything that isn't dollars with up to 2 decimals. */
export const dollarsToCents = (value: string): number | null => {
    const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(value.trim());
    if (!match) return null;
    return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
};

// Used by the form in the browser and again by the server action.
export const transferSchema = z.object({
    sourceAccountId: z.string().trim().min(1, "Choose the account to send from"),
    // Trim first: a pasted or autofilled email often ends with a space.
    recipientEmail: z.string().trim().toLowerCase().pipe(z.email("Enter the recipient's email address")),
    amount: z
        .string()
        .trim()
        .min(1, "Enter an amount")
        .refine((value) => dollarsToCents(value) !== null, "Enter an amount like 25 or 25.50")
        .refine((value) => (dollarsToCents(value) ?? 0) > 0, "The amount must be more than $0")
        .refine(
            (value) => (dollarsToCents(value) ?? 0) <= MAX_TRANSFER_DOLLARS * 100,
            `You can send up to $${MAX_TRANSFER_DOLLARS.toLocaleString("en-US")} at a time`
        ),
    note: z.string().trim().max(140, "Keep the note under 140 characters").optional(),
});

export type TransferFormValues = z.infer<typeof transferSchema>;
