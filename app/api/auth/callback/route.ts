import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const next = searchParams.get("next") ?? "/onboarding";

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Upon successful email verification and session creation,
            // directly land the user on the onboarding page
            return NextResponse.redirect(`${origin}${next}`);
        }
    }

    // If there is an error or no code, redirect to login with an error message
    return NextResponse.redirect(`${origin}/login?error=Verification failed or link expired.`);
}
