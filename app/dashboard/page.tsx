import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import QRCodeGenerator from "@/components/QRCodeGenerator";
import EditProfileSection from "./EditProfileSection";
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        redirect("/login");
    }

    const { data: profile } = await supabase
        .from("business_profiles")
        .select("slug, business_name, google_review_link, logo_url, extra_data")
        .eq("user_id", user.id)
        .single();

    if (!profile) {
        redirect("/onboarding");
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const publicReviewUrl = `${baseUrl}/${profile.slug}`;
    const privateFeedback: any[] = (profile.extra_data as any)?.private_feedback || [];

    return (
        <div className="min-h-screen bg-white dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-50 p-6 sm:p-12 transition-colors">
            <div className="max-w-3xl mx-auto space-y-12">
                <header className="flex items-center justify-between">
                    <h1 className="text-xl font-medium tracking-tight">Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <form action="/api/auth/sign-out" method="POST">
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 px-5 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900 transition-colors"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign out
                            </button>
                        </form>
                    </div>
                </header>

                <main className="space-y-12 animate-in fade-in duration-500">
                    <div>
                        <h2 className="text-3xl font-semibold mb-2">Welcome, {profile.business_name}</h2>
                        <p className="text-zinc-500 text-lg mb-8">Your custom review page is live and ready.</p>

                        <EditProfileSection
                            initialData={{
                                businessName: profile.business_name,
                                googleReviewLink: profile.google_review_link,
                                logoUrl: profile.logo_url,
                                industry: (profile.extra_data as any)?.industry,
                                services: (profile.extra_data as any)?.services
                            }}
                        />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
                            <p className="text-sm font-medium text-zinc-500 mb-1">Reviews Generated</p>
                            <p className="text-4xl font-semibold tracking-tight">{(profile.extra_data as any)?.review_count ?? 0}</p>
                        </div>
                    </div>

                    {/* Page Link */}
                    <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 break-all">{publicReviewUrl}</span>
                        <a href={publicReviewUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center justify-center rounded-xl bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors">
                            Visit page &rarr;
                        </a>
                    </div>

                    <div className="pt-12 border-t border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-xl font-medium mb-2">Display QR Code</h3>
                        <p className="text-zinc-500 text-sm mb-8">Scan this code to visit your review page.</p>
                        <QRCodeGenerator initialUrl={publicReviewUrl} />
                    </div>

                    {privateFeedback.length > 0 && (
                        <div className="pt-12 border-t border-zinc-200 dark:border-zinc-800">
                            <h3 className="text-xl font-medium mb-6">Recent Private Feedback</h3>
                            <div className="space-y-4">
                                {privateFeedback.map((fb) => (
                                    <div key={fb.id} className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex items-center rounded-md bg-red-50 dark:bg-red-950/30 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-400 ring-1 ring-inset ring-red-600/10 dark:ring-red-500/20">
                                                    Low Rating
                                                </span>
                                                <span className="text-xs text-zinc-500">
                                                    {new Date(fb.date).toLocaleDateString()}
                                                </span>
                                            </div>
                                            {fb.serviceName && (
                                                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                                                    Service: {fb.serviceName}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-zinc-700 dark:text-zinc-300 mb-4 whitespace-pre-wrap">
                                            {fb.message}
                                        </div>
                                        {fb.ratings && (
                                            <div className="flex flex-wrap gap-2">
                                                {Object.entries(fb.ratings).map(([cat, rating]) => {
                                                    if (!rating) return null;
                                                    return (
                                                        <span key={cat} className="inline-flex items-center rounded bg-zinc-100 dark:bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                                            {cat}: {rating as string}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
