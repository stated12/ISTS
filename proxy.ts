import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_URL, SUPABASE_ANON } from "./lib/supabase/env";

// Refreshes the Supabase session cookie and sends signed-out visitors away from private admin pages.
const OPEN = ["/admin/login", "/admin/bootstrap", "/admin/recover", "/admin/health", "/admin/set-password"];
export async function proxy(request: NextRequest) {
  const url = SUPABASE_URL; const anon = SUPABASE_ANON;
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  if (!path.startsWith("/admin")) return response;
  if (!url || !anon) return OPEN.includes(path) ? response : NextResponse.redirect(new URL("/admin/login", request.url));
  const supabase = createServerClient(url, anon, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: (list) => { list.forEach(({ name, value }) => request.cookies.set(name, value)); response = NextResponse.next({ request }); list.forEach(({ name, value, options }) => response.cookies.set(name, value, options)); },
  } });
  const { data } = await supabase.auth.getUser();
  if (!data.user && !OPEN.includes(path)) return NextResponse.redirect(new URL("/admin/login", request.url));
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
