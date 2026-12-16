export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
export function adminConfigured(): boolean {
  return supabaseConfigured() && Boolean(SERVICE_KEY());
}
// Pasted values often carry quotes, spaces, newlines or a trailing path. Clean them so a harmless paste slip cannot break the site.
export const clean = (v?: string) => (v ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
export const SUPABASE_URL = clean(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/(rest|auth|storage)\/v1.*$/i, "").replace(/\/+$/, "");
export const SUPABASE_ANON = clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const SERVICE_KEY = () => clean(process.env.SUPABASE_SERVICE_ROLE_KEY);
