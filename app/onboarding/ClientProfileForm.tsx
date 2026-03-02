"use client";

import { useState } from "react";
import { Loader2, Upload, Link as LinkIcon, Building, X, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import industries from "@/data/industries.json";

interface ClientProfileFormProps {
    initialData?: {
        businessName: string;
        googleReviewLink: string;
        logoUrl: string | null;
        industry?: string;
        services?: string[];
    };
    onSuccess?: () => void;
}

export default function ClientProfileForm({ initialData, onSuccess }: ClientProfileFormProps = {}) {
    const [businessName, setBusinessName] = useState(initialData?.businessName || "");
    const [googleReviewLink, setGoogleReviewLink] = useState(initialData?.googleReviewLink || "");
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(initialData?.logoUrl || null);
    const [industry, setIndustry] = useState(initialData?.industry || "");
    const [services, setServices] = useState<string[]>(initialData?.services || []);
    const [customService, setCustomService] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const industryData = industry ? (industries as any)[industry] : null;
    const defaultServices: string[] = industryData?.defaultServices || [];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setLogoFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const toggleService = (service: string) => {
        setServices((prev) =>
            prev.includes(service)
                ? prev.filter((s) => s !== service)
                : [...prev, service]
        );
    };

    const addCustomService = () => {
        const trimmed = customService.trim();
        if (trimmed && !services.includes(trimmed)) {
            setServices((prev) => [...prev, trimmed]);
            setCustomService("");
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            // Default to the existing previewUrl if there's no new file being uploaded
            let finalLogoUrl = previewUrl;

            if (logoFile) {
                const fileExt = logoFile.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `public/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('logos')
                    .upload(filePath, logoFile);

                if (uploadError) throw new Error("Failed to upload logo.");

                const { data } = supabase.storage.from('logos').getPublicUrl(filePath);
                finalLogoUrl = data.publicUrl;
            }

            const response = await fetch("/api/business", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ businessName, googleReviewLink, logoUrl: finalLogoUrl, industry, services }),
            });

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(responseData.error || "Failed to save profile.");
            }

            if (onSuccess) {
                onSuccess();
            } else {
                router.push("/dashboard");
            }
            router.refresh();

        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSaveProfile} className="space-y-8 animate-in fade-in duration-500">
            {/* Logo Upload */}
            <div className="space-y-3">
                <label className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                    Business Logo (Optional)
                </label>
                <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0">
                        {previewUrl ? (
                            <img src={previewUrl} alt="Logo preview" className="w-full h-full object-cover" />
                        ) : (
                            <Upload className="h-6 w-6 text-zinc-400" />
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="logo-upload"
                            className="cursor-pointer inline-flex items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                            Upload Image
                        </label>
                        <input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                        <p className="text-xs text-zinc-500">JPG, PNG or GIF. Max 2MB.</p>
                    </div>
                </div>
            </div>

            <div className="space-y-5">
                <div className="flex flex-col gap-2">
                    <label htmlFor="businessName" className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        Business Name
                    </label>
                    <div className="relative">
                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
                        <input
                            id="businessName"
                            type="text"
                            required
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 pl-12 pr-4 py-3 sm:py-4 text-base focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                            placeholder="Acme Corp"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="googleReviewLink" className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        Google Review Link
                    </label>
                    <div className="relative">
                        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
                        <input
                            id="googleReviewLink"
                            type="url"
                            required
                            value={googleReviewLink}
                            onChange={(e) => setGoogleReviewLink(e.target.value)}
                            className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 pl-12 pr-4 py-3 sm:py-4 text-base focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none"
                            placeholder="https://g.page/r/..."
                        />
                    </div>
                    <p className="text-xs text-zinc-500 ml-1">The direct URL to your Google Business review form.</p>
                </div>

                {/* Industry Selector */}
                <div className="flex flex-col gap-2">
                    <label htmlFor="industry" className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        Industry
                    </label>
                    <select
                        id="industry"
                        value={industry}
                        onChange={(e) => {
                            setIndustry(e.target.value);
                            setServices([]);
                        }}
                        className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-3 sm:py-4 text-base focus:border-zinc-900 dark:focus:border-zinc-100 rounded-2xl transition-colors outline-none appearance-none"
                    >
                        <option value="">Select your industry</option>
                        {Object.entries(industries).map(([key, val]: [string, any]) => (
                            <option key={key} value={key}>
                                {val.emoji} {val.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Services Multi-Select */}
                {industry && (
                    <div className="flex flex-col gap-3 animate-in fade-in duration-300">
                        <label className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                            Services You Offer
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {defaultServices.map((service: string) => (
                                <button
                                    key={service}
                                    type="button"
                                    onClick={() => toggleService(service)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${services.includes(service)
                                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-50 dark:text-zinc-900 dark:border-zinc-50"
                                        : "bg-transparent text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600"
                                        }`}
                                >
                                    {service}
                                </button>
                            ))}
                            {/* Show custom services that aren't in defaults */}
                            {services
                                .filter((s) => !defaultServices.includes(s))
                                .map((service) => (
                                    <button
                                        key={service}
                                        type="button"
                                        onClick={() => toggleService(service)}
                                        className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-50 dark:text-zinc-900 dark:border-zinc-50 flex items-center gap-1.5"
                                    >
                                        {service}
                                        <X className="h-3 w-3" />
                                    </button>
                                ))}
                        </div>
                        {/* Custom service input */}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={customService}
                                onChange={(e) => setCustomService(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomService(); } }}
                                placeholder="Add custom service..."
                                className="flex-1 bg-transparent border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-sm focus:border-zinc-900 dark:focus:border-zinc-100 rounded-xl transition-colors outline-none"
                            />
                            <button
                                type="button"
                                onClick={addCustomService}
                                disabled={!customService.trim()}
                                className="px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 transition-colors"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="text-xs text-zinc-500">Select the services you offer, or add custom ones.</p>
                    </div>
                )}
            </div>

            {error && (
                <div className="text-sm font-medium text-red-500 dark:text-red-400 mt-2">
                    {error}
                </div>
            )}

            <div className="pt-6">
                <button
                    type="submit"
                    disabled={isLoading || !businessName || !googleReviewLink}
                    className="flex w-full justify-center items-center rounded-2xl bg-zinc-900 dark:bg-zinc-50 px-4 py-4 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                    {initialData ? "Update Profile" : "Save Profile"}
                </button>
            </div>
        </form>
    );
}
