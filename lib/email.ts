import "server-only";
import { EMAIL_TEMPLATES } from "./content/emails";
import { supabaseAdmin } from "./supabase/admin";
import { adminConfigured } from "./supabase/env";

export type EmailStatus = "sent" | "failed" | "not_configured";
const render = (s: string, v: Record<string, string>) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? "");

export async function sendTemplate(code: string, to: string, vars: Record<string, string>, reference?: string): Promise<EmailStatus> {
  let subject = ""; let body = "";
  const def = EMAIL_TEMPLATES.find((t) => t[0] === code);
  if (def) { subject = def[1]; body = def[2]; }
  if (adminConfigured()) {
    try { const { data } = await supabaseAdmin().from("email_templates").select("subject,body").eq("code", code).maybeSingle(); if (data) { subject = data.subject; body = data.body; } } catch {}
  }
  if (!subject) return "failed";
  const status = await sendEmail(to, render(subject, vars), render(body, vars));
  if (adminConfigured()) {
    try { await supabaseAdmin().from("email_log").insert({ to_email: to, template: code, reference: reference ?? null, status }); } catch {}
  }
  return status;
}

export const emailConfigured = () => Boolean(process.env.EMAIL_FROM && (process.env.BREVO_API_KEY || process.env.RESEND_API_KEY));
// "Name <addr@x.org>" or "addr@x.org"
function parseFrom(f: string): { name?: string; email: string } { const m = f.match(/^\s*(.*?)\s*<([^>]+)>\s*$/); return m ? { name: m[1].replace(/^"|"$/g, "") || undefined, email: m[2].trim() } : { email: f.trim() }; }

// Sends through Brevo (preferred) or Resend, whichever key is configured.
export async function sendEmail(to: string, subject: string, text: string): Promise<EmailStatus> {
  const from = process.env.EMAIL_FROM; const brevo = process.env.BREVO_API_KEY?.trim(); const resend = process.env.RESEND_API_KEY?.trim();
  if (!from || (!brevo && !resend)) return "not_configured";
  try {
    if (brevo) {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: parseFrom(from), to: [{ email: to }], subject, textContent: text }),
      });
      if (!res.ok) console.error("brevo send failed", res.status, (await res.text()).slice(0, 200));
      return res.ok ? "sent" : "failed";
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return res.ok ? "sent" : "failed";
  } catch { return "failed"; }
}
