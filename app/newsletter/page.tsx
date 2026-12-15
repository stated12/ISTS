import { PageHeader, Section } from "@/components/ui";
import { NewsletterForm } from "@/components/NewsletterForm";
export const metadata = { title: "Newsletter", description: "Occasional updates on publications, events and programmes. Double opt-in, unsubscribe any time." };
export default function Newsletter() {
  return (<><PageHeader eyebrow="Newsletter" title="Stay informed" lead="Occasional updates on publications, events and programmes. You confirm by email first, and can leave with one click." />
    <Section tone="white"><div className="mx-auto max-w-xl"><NewsletterForm /></div></Section></>);
}
