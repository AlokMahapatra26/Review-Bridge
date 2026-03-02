"use client";

import { useState } from "react";
import ClientProfileForm from "@/app/onboarding/ClientProfileForm";
import { Settings2, X } from "lucide-react";

interface EditProfileSectionProps {
    initialData: {
        businessName: string;
        googleReviewLink: string;
        logoUrl: string | null;
        industry?: string;
        services?: string[];
    };
}

export default function EditProfileSection({ initialData }: EditProfileSectionProps) {
    const [isEditing, setIsEditing] = useState(false);

    if (!isEditing) {
        return (
            <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors w-full sm:w-auto"
            >
                <Settings2 className="h-4 w-4" />
                Edit Profile
            </button>
        );
    }

    return (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 bg-zinc-50 dark:bg-zinc-900/50 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-medium">Edit Profile</h3>
                <button
                    onClick={() => setIsEditing(false)}
                    className="p-2 -mr-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <ClientProfileForm
                initialData={initialData}
                onSuccess={() => {
                    setIsEditing(false);
                    window.location.reload(); // Hard refresh to update everything quickly
                }}
            />
        </div>
    );
}
