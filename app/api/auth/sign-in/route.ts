import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: error.status || 401 });
        }

        return NextResponse.json({ message: "Sign in successful", data }, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
