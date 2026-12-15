import { PageHeader, Section, Notice } from "@/components/ui";
import { ApplyForm } from "@/components/ApplyForm";
import { FORMS } from "@/lib/forms";
import { CONSENT_TEXT } from "@/lib/content/legal";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (<><PageHeader eyebrow="Contact" title="Contact the Institute" lead="General questions, corrections and right of reply, privacy requests and sensitive questions." />
    <Section tone="white"><div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div><Notice tone="warn">{FORMS.contact.warning} For a sensitive question, describe it in general terms. Do not attach documents.</Notice><div className="mt-5"><ApplyForm form={FORMS.contact} consent={CONSENT_TEXT} /></div></div>
      <aside className="space-y-4 text-sm"><div className="rounded-lg border border-line bg-ivory p-4"><h2 className="text-lg">Other routes</h2><ul className="mt-2 list-disc space-y-1 pl-5"><li><a href="/collaborate/media">Media enquiries</a></li><li>Corrections: choose &ldquo;Correction or right of reply&rdquo;.</li><li>Privacy requests: choose &ldquo;Privacy request&rdquo;.</li></ul><p className="mt-3 text-slate">The Institute is not an emergency service. In an emergency contact the relevant authorities directly.</p></div></aside></div></Section></>);
}
