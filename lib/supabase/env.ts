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

// Which project a legacy JWT-style key belongs to (the "ref" claim). Returns null for new-style or unreadable keys.
export function keyInfo(k?: string): { role?: string; ref?: string; len: number; style: string } {
  const v = clean(k); const len = v.length;
  if (!v) return { len: 0, style: "empty" };
  if (v.startsWith("sb_secret_")) return { len, style: "new secret key", role: "service_role" };
  if (v.startsWith("sb_publishable_")) return { len, style: "new publishable key", role: "anon" };
  try { const j = JSON.parse(Buffer.from(v.split(".")[1], "base64url").toString()); return { len, style: "legacy JWT", role: j.role, ref: j.ref }; } catch { return { len, style: "unreadable (not a Supabase key?)" }; }
}
export const urlRef = () => { try { return new URL(SUPABASE_URL).host.split(".")[0]; } catch { return ""; } };
