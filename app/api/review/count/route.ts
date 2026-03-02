import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { slug } = await request.json();

        if (!slug) {
            return NextResponse.json({ error: "Slug is required." }, { status: 400 });
        }

        const supabase = await createClient();

        // Fetch current extra_data
        const { data: profile } = await supabase
            .from("business_profiles")
            .select("extra_data")
            .eq("slug", slug)
            .single();

        if (profile) {
            const currentCount = (profile.extra_data as any)?.review_count || 0;
            await supabase
                .from("business_profiles")
                .update({
                    extra_data: {
                        ...((profile.extra_data as any) || {}),
                        review_count: currentCount + 1,
                    },
                })
                .eq("slug", slug);
        }

        return NextResponse.json({ success: true }, { status: 200 });
    } catch {
        return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
    }
}
