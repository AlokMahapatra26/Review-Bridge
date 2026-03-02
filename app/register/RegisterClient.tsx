"use client";

import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";

export default function RegisterClient() {
    const [businessName, setBusinessName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setIsSuccess(false);

        try {
            const response = await fetch("/api/auth/sign-up", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, businessName }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Registration failed.");
            }

            setIsSuccess(true);

        } catch (err) {
            setError(err instanceof Error ? err.message : "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="flex flex-col min-h-screen items-center justify-center bg-white dark:bg-zinc-950 p-6 font-sans text-center">
                <div className="w-full max-w-sm flex flex-col items-center animate-in zoom-in duration-500 fade-in">
                    <div className="w-20 h-20 bg-zinc-50 dark:bg-zinc-900 rounded-[2rem] flex items-center justify-center mb-8 border border-zinc-100 dark:border-zinc-800 shadow-sm">
                        <MailCheck className="h-8 w-8 text-zinc-900 dark:text-zinc-50" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50 mb-3">
                        Check your email
                    </h2>
                    <p className="text-zinc-500 mb-8 max-w-[260px] leading-relaxed">
                        We sent a verification link to <br />
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">{email}</span>
                    </p>
                    <div className="w-full h-px bg-zinc-100 dark:bg-zinc-800 mb-8" />
                    <p className="text-sm text-zinc-400 dark:text-zinc-500">
                        Click the link in the email to verify your account and automatically log in.
                    </p>
                    <Link
                        href="/login"
                        className="text-sm font-medium text-zinc-900 dark:text-zinc-50 mt-8 hover:underline underline-offset-4"
                    >
                        Back to login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-white dark:bg-zinc-950 p-6 font-sans">
            <div className="w-full max-w-sm">
                <div className="space-y-2 text-center">
                    <h2 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50">
                        Create account
                    </h2>
                    <p className="text-sm text-zinc-500">
                        Join us to get started
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSignUp}>
                    <div className="space-y-5">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="businessName" className="text-sm font-medium text-zinc-500">Business</label>
                            <input
                                id="businessName" name="businessName" type="text" required
                                value={businessName} onChange={(e) => setBusinessName(e.target.value)}
                                suppressHydrationWarning
                                className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-3 sm:py-4 text-base sm:text-lg focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                                placeholder="Acme Corp"
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="email" className="text-sm font-medium text-zinc-500">Email</label>
                            <input
                                id="email" name="email" type="email" autoComplete="email" required
                                value={email} onChange={(e) => setEmail(e.target.value)}
                                suppressHydrationWarning
                                className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-3 sm:py-4 text-base sm:text-lg focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                                placeholder="name@example.com"
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="password" className="text-sm font-medium text-zinc-500">Password</label>
                            <input
                                id="password" name="password" type="password" autoComplete="new-password" required
                                value={password} onChange={(e) => setPassword(e.target.value)}
                                suppressHydrationWarning
                                className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-3 sm:py-4 text-base sm:text-lg focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm font-medium text-red-500 dark:text-red-400 mt-2">{error}</div>
                    )}

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isLoading || !email || !password || !businessName}
                            className="flex w-full justify-center items-center rounded-2xl bg-zinc-900 dark:bg-zinc-50 px-4 py-4 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                            Sign Up
                        </button>
                    </div>
                </form>

                <div className="mt-8 text-center text-sm">
                    <span className="text-zinc-500">Already have an account?{" "}</span>
                    <Link href="/login" className="font-medium text-zinc-900 dark:text-zinc-50 hover:underline underline-offset-4">
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
