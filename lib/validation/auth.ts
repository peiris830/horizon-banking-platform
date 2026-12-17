import { z } from "zod";

// Trimmed and lowercased before the format check: a pasted or autofilled
// email often ends with a space.
const emailField = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

// Shared by the client forms now and by the server actions in step 12,
// so the same rules are enforced on both sides.

export const signInSchema = z.object({
    email: emailField,
    password: z.string().min(1, "Enter your password"),
});

const signUpFields = {
    firstName: z.string().trim().min(1, "Enter your first name").max(50),
    lastName: z.string().trim().min(1, "Enter your last name").max(50),
    email: emailField,
    password: z
        .string()
        .min(12, "Use at least 12 characters")
        .max(128, "Use at most 128 characters"),
};

// What the server receives from the sign-up request (no confirmPassword).
// Extra keys such as `name` and `callbackURL` are allowed through.
export const signUpServerSchema = z.looseObject(signUpFields);

export const signUpSchema = z
    .object({
        ...signUpFields,
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
