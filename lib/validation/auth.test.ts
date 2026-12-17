import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema, signUpServerSchema } from "./auth";

const signUp = {
    firstName: "Sam",
    lastName: "Perera",
    email: "sam@example.com",
    password: "a-long-password",
    confirmPassword: "a-long-password",
};

describe("auth validation", () => {
    it("accepts a valid sign-up", () => {
        expect(signUpSchema.safeParse(signUp).success).toBe(true);
    });

    it("requires 12-128 character passwords", () => {
        const short = signUpSchema.safeParse({ ...signUp, password: "short", confirmPassword: "short" });
        expect(short.error?.issues[0]?.message).toBe("Use at least 12 characters");
        const long = "x".repeat(129);
        expect(signUpSchema.safeParse({ ...signUp, password: long, confirmPassword: long }).success).toBe(false);
    });

    it("requires matching passwords", () => {
        const result = signUpSchema.safeParse({ ...signUp, confirmPassword: "something-else" });
        expect(result.error?.issues[0]).toMatchObject({ message: "Passwords don't match", path: ["confirmPassword"] });
    });

    it("rejects blank names on the server even with extra fields", () => {
        const result = signUpServerSchema.safeParse({ ...signUp, firstName: "  ", name: "x", callbackURL: "/" });
        expect(result.error?.issues[0]?.message).toBe("Enter your first name");
    });

    it("requires an email and password to sign in", () => {
        expect(signInSchema.safeParse({ email: "nope", password: "" }).error?.issues).toHaveLength(2);
    });
});

describe("email fields", () => {
    it("ignore surrounding spaces and letter case", () => {
        expect(signInSchema.parse({ email: " Sam@Example.com ", password: "x" }).email).toBe("sam@example.com");
        expect(signUpServerSchema.parse({ ...signUp, email: "Sam@Example.com " }).email).toBe("sam@example.com");
    });
});
