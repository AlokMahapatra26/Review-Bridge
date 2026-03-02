import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password, businessName } = body;

        if (!email || !password || !businessName) {
            return NextResponse.json(
                { error: "Email, password, and business name are required" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Dynamically grab the origin so we can tell Supabase where to redirect after clicking verification link
        const origin = request.headers.get("origin") || "http://localhost:3000";

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    business_name: businessName,
                },
                emailRedirectTo: `${origin}/api/auth/callback`,
            }
        });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: error.status || 500 });
        }

        return NextResponse.json(
            { message: "Registration successful. Please check your email for the verification link to proceed.", data },
            { status: 200 }
        );
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
