import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { slug, message, ratings, serviceName } = await request.json();

        if (!slug || !message) {
            return NextResponse.json({ error: "Slug and message are required." }, { status: 400 });
        }

        const supabase = await createClient();

        // Fetch current extra_data
        const { data: profile } = await supabase
            .from("business_profiles")
            .select("extra_data")
            .eq("slug", slug)
            .single();

        if (profile) {
            const currentExtraData = (profile.extra_data as any) || {};
            const existingFeedback = currentExtraData.private_feedback || [];

            const newFeedback = {
                id: crypto.randomUUID(),
                date: new Date().toISOString(),
                message,
                ratings,
                serviceName
            };

            await supabase
                .from("business_profiles")
                .update({
                    extra_data: {
                        ...currentExtraData,
                        private_feedback: [newFeedback, ...existingFeedback],
                    },
                })
                .eq("slug", slug);
        }

        return NextResponse.json({ success: true }, { status: 200 });
    } catch {
        return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
    }
}
