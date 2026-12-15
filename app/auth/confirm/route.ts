import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

// Handles invitation and password-reset links (configure the Supabase email templates as described in docs/DEPLOYMENT.md).
export async function GET(req: NextRequest) {
  const token_hash = req.nextUrl.searchParams.get("token_hash"); const type = req.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const nextParam = req.nextUrl.searchParams.get("next") ?? "/admin/set-password";
  const next = nextParam.startsWith("/admin/") ? nextParam : "/admin/set-password"; // never redirect off-site
  if (token_hash && type) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.verifyOtp({ type, token_hash });
    if (!error) return NextResponse.redirect(new URL(next, req.url));
  }
  return NextResponse.redirect(new URL("/admin/login?error=link", req.url));
}
