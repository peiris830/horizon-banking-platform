'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormInput from "@/components/FormInput";
import {
    signInSchema,
    signUpSchema,
    type SignInValues,
    type SignUpValues,
} from "@/lib/validation/auth";

// Until the auth backend is wired up (step 12), a valid submit only shows a notice.
const NOT_CONNECTED_MESSAGE = "Sign-in isn't connected yet. Your details were not sent anywhere.";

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

const SignInForm = ({ onDone }: { onDone: (message: string) => void }) => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

    const onSubmit = async () => {
        onDone(NOT_CONNECTED_MESSAGE);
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

const SignUpForm = ({ onDone }: { onDone: (message: string) => void }) => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) });

    const onSubmit = async () => {
        onDone(NOT_CONNECTED_MESSAGE);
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
    const [notice, setNotice] = useState<string | null>(null);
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

            {isSignIn ? <SignInForm onDone={setNotice} /> : <SignUpForm onDone={setNotice} />}

            {notice && (
                <p role="status" className="text-14 rounded-lg bg-blue-25 px-4 py-3 text-blue-700">
                    {notice}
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
