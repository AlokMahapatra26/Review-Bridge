import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import slugify from "slugify";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { businessName, googleReviewLink, logoUrl, industry, services } = body;

        if (!businessName || !googleReviewLink) {
            return NextResponse.json(
                { error: "Business name and Google review link are required." },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // 1. Verify user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // 2. Check if profile exists
        const { data: existingProfile } = await supabase
            .from("business_profiles")
            .select("id")
            .eq("user_id", user.id)
            .single();

        const payload: any = {
            business_name: businessName,
            google_review_link: googleReviewLink,
        };

        if (logoUrl !== undefined) {
            payload.logo_url = logoUrl || null;
        }

        let result;

        if (existingProfile) {
            // UPDATE
            // First fetch existing extra_data to preserve review_count
            const { data: currProfile } = await supabase
                .from("business_profiles")
                .select("extra_data")
                .eq("user_id", user.id)
                .single();

            const currentExtraData = currProfile?.extra_data || {};
            payload.extra_data = {
                ...currentExtraData,
                industry: industry || null,
                services: services || [],
            };

            const { data, error } = await supabase
                .from("business_profiles")
                .update(payload)
                .eq("user_id", user.id)
                .select()
                .single();

            if (error) throw error;
            result = data;
        } else {
            // INSERT
            const baseSlug = slugify(businessName, { lower: true, strict: true });
            const uniqueSuffix = Math.random().toString(36).substring(2, 6);

            payload.user_id = user.id;
            payload.slug = `${baseSlug}-${uniqueSuffix}`;
            payload.extra_data = {
                industry: industry || null,
                services: services || [],
            };

            const { data, error } = await supabase
                .from("business_profiles")
                .insert(payload)
                .select()
                .single();

            if (error) {
                if (error.code === '23505') {
                    return NextResponse.json({ error: "A business with this name already caused a collision. Please try again." }, { status: 409 });
                }
                throw error;
            }
            result = data;
        }

        return NextResponse.json({ message: "Profile saved successfully.", data: result }, { status: 200 });

    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json(
            { error: error?.message || "An unexpected error occurred." },
            { status: 500 }
        );
    }
}
