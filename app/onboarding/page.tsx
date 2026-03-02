import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import ClientProfileForm from "./ClientProfileForm";

export default async function OnboardingPage() {
    const supabase = await createClient();

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        redirect("/login");
    }

    // Check if profile exists
    const { data: profile } = await supabase
        .from("business_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

    if (profile) {
        redirect("/dashboard");
    }

    return (
        <div className="min-h-screen bg-white dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-50 p-6 sm:p-12">
            <div className="max-w-2xl mx-auto w-full space-y-12">
                <header className="flex items-center justify-between">
                    <h1 className="text-xl font-medium tracking-tight">Onboarding</h1>
                    <form action="/api/auth/sign-out" method="POST">
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 px-5 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900 transition-colors"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign out
                        </button>
                    </form>
                </header>

                <main>
                    <div className="space-y-2 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-3xl font-semibold">Complete Profile</h2>
                        <p className="text-zinc-500 text-lg">Set up the details for your custom review page to continue.</p>
                    </div>

                    <ClientProfileForm />
                </main>
            </div>
        </div>
    );
}
