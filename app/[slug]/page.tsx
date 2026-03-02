import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import ReviewClient from "./ReviewClient";

export default async function PublicBusinessPage({ params }: { params: Promise<{ slug: string }> }) {
    const resolvedParams = await params;
    const { slug } = resolvedParams;

    const supabase = await createClient();

    const { data: business, error } = await supabase
        .from("business_profiles")
        .select("business_name, google_review_link, logo_url, extra_data")
        .eq("slug", slug)
        .single();

    if (error || !business) {
        notFound();
    }

    return (
        <ReviewClient
            businessName={business.business_name}
            googleReviewLink={business.google_review_link}
            logoUrl={business.logo_url}
            slug={slug}
            services={(business.extra_data as any)?.services || []}
        />
    );
}
