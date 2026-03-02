import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const supabase = await createClient();

        // Check if a user's logged in
        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (session) {
            await supabase.auth.signOut();
        }

        // Redirect back to the login page after successful sign out
        const origin = request.headers.get("origin") || "http://localhost:3000";
        return NextResponse.redirect(`${origin}/login`, { status: 302 });
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
