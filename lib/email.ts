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

export async function sendEmail(to: string, subject: string, text: string): Promise<EmailStatus> {
  const key = process.env.RESEND_API_KEY; const from = process.env.EMAIL_FROM;
  if (!key || !from) return "not_configured";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return res.ok ? "sent" : "failed";
  } catch { return "failed"; }
}
