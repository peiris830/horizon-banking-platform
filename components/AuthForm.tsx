'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormInput from "@/components/FormInput";
import { authClient } from "@/lib/auth-client";
import {
    signInSchema,
    signUpSchema,
    type SignInValues,
    type SignUpValues,
} from "@/lib/validation/auth";

type AuthError = { status?: number; message?: string } | null;

const describeError = (error: AuthError, fallback: string) => {
    if (error?.status === 429) return "Too many attempts. Please wait a minute and try again.";
    return error?.message || fallback;
};

const SubmitButton = ({ label, isSubmitting }: { label: string; isSubmitting: boolean }) => (
    <button
        type="submit"
        disabled={isSubmitting}
        className="form-btn flex-center w-full gap-2 py-2.5 disabled:opacity-70"
    >
        {isSubmitting && (
            <Image src="/icons/loader.svg" alt="" width={20} height={20} className="animate-spin" />
        )}
        {isSubmitting ? "Loading..." : label}
    </button>
);

const SignInForm = ({ onError }: { onError: (message: string | null) => void }) => {
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

    const onSubmit = async (values: SignInValues) => {
        onError(null);
        const { error } = await authClient.signIn.email(values);
        if (error) {
            onError(describeError(error, "Invalid email or password."));
            return;
        }
        router.push("/");
        router.refresh();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
            <FormInput
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                registration={register("email")}
                error={errors.email}
            />
            <FormInput
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                registration={register("password")}
                error={errors.password}
            />
            <SubmitButton label="Sign in" isSubmitting={isSubmitting} />
        </form>
    );
};

const SignUpForm = ({ onError }: { onError: (message: string | null) => void }) => {
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) });

    const onSubmit = async ({ firstName, lastName, email, password }: SignUpValues) => {
        onError(null);
        const { error } = await authClient.signUp.email({
            name: `${firstName} ${lastName}`,
            firstName,
            lastName,
            email,
            password,
        });
        if (error) {
            onError(describeError(error, "We couldn't create your account. Please try again."));
            return;
        }
        router.push("/");
        router.refresh();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
            <div className="flex gap-4">
                <FormInput
                    label="First name"
                    autoComplete="given-name"
                    placeholder="First name"
                    registration={register("firstName")}
                    error={errors.firstName}
                />
                <FormInput
                    label="Last name"
                    autoComplete="family-name"
                    placeholder="Last name"
                    registration={register("lastName")}
                    error={errors.lastName}
                />
            </div>
            <FormInput
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                registration={register("email")}
                error={errors.email}
            />
            <FormInput
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 12 characters"
                registration={register("password")}
                error={errors.password}
            />
            <FormInput
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                registration={register("confirmPassword")}
                error={errors.confirmPassword}
            />
            <SubmitButton label="Create account" isSubmitting={isSubmitting} />
        </form>
    );
};

const AuthForm = ({ type }: AuthFormProps) => {
    const [formError, setFormError] = useState<string | null>(null);
    const isSignIn = type === "sign-in";

    return (
        <section className="auth-form">
            <header className="flex flex-col gap-5 md:gap-8">
                <Link href="/" className="flex cursor-pointer items-center gap-1">
                    <Image src="/icons/logo.svg" width={34} height={34} alt="Horizon logo" />
                    <span className="text-26 font-ibm-plex-serif font-bold text-black-1">Horizon</span>
                </Link>

                <div className="flex flex-col gap-1 md:gap-3">
                    <h1 className="text-24 lg:text-36 font-semibold text-gray-900">
                        {isSignIn ? "Sign in" : "Sign up"}
                    </h1>
                    <p className="text-16 font-normal text-gray-600">Please enter your details</p>
                </div>
            </header>

            {isSignIn ? <SignInForm onError={setFormError} /> : <SignUpForm onError={setFormError} />}

            {formError && (
                <p role="alert" className="text-14 rounded-lg bg-pink-25 px-4 py-3 text-pink-700">
                    {formError}
                </p>
            )}

            <footer className="flex justify-center gap-1">
                <p className="text-14 font-normal text-gray-600">
                    {isSignIn ? "Don't have an account?" : "Already have an account?"}
                </p>
                <Link href={isSignIn ? "/sign-up" : "/sign-in"} className="form-link">
                    {isSignIn ? "Sign up" : "Sign in"}
                </Link>
            </footer>
        </section>
    );
};

export default AuthForm;
