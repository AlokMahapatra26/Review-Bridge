"use client";

import { useState, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlError = searchParams?.get("error");

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/auth/sign-in", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Authentication failed.");
            }

            router.refresh();
            router.push("/onboarding");

        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form className="mt-8 space-y-6" onSubmit={handleSignIn}>
            <div className="space-y-5">
                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="email"
                        className="text-sm font-medium text-zinc-500"
                    >
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        suppressHydrationWarning
                        className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-3 sm:py-4 text-base sm:text-lg focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                        placeholder="name@example.com"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="password"
                        className="text-sm font-medium text-zinc-500"
                    >
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        suppressHydrationWarning
                        className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-3 sm:py-4 text-base sm:text-lg focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                        placeholder="••••••••"
                    />
                </div>
            </div>

            {(error || urlError) && (
                <div className="text-sm font-medium text-red-500 dark:text-red-400 mt-2">
                    {error || urlError}
                </div>
            )}

            <div className="pt-4">
                <button
                    type="submit"
                    disabled={isLoading || !email || !password}
                    className="flex w-full justify-center items-center rounded-2xl bg-zinc-900 dark:bg-zinc-50 px-4 py-4 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                    Sign In
                </button>
            </div>
        </form>
    );
}

export default function LoginClient() {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-white dark:bg-zinc-950 p-6 font-sans">
            <div className="w-full max-w-sm">
                <div className="space-y-2 text-center">
                    <h2 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50">
                        Welcome back
                    </h2>
                    <p className="text-sm text-zinc-500">
                        Sign in to continue
                    </p>
                </div>

                <Suspense fallback={<div className="h-64 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-zinc-300" /></div>}>
                    <LoginForm />
                </Suspense>

                <div className="mt-8 text-center text-sm">
                    <span className="text-zinc-500">
                        Don't have an account?{" "}
                    </span>
                    <Link
                        href="/register"
                        className="font-medium text-zinc-900 dark:text-zinc-50 hover:underline underline-offset-4"
                    >
                        Sign up
                    </Link>
                </div>
            </div>
        </div>
    );
}
