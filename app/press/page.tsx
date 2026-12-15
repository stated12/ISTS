import { PageHeader, Section, Card, Button } from "@/components/ui";
import { SITE } from "@/lib/content/site";
export const metadata = { title: "Press kit", description: "Logo, boilerplate and media contact for the ISTS Institute." };
export default function Press() {
  return (<><PageHeader eyebrow="Press" title="Press kit" lead="Approved wording and assets for media and partners." />
    <Section tone="white"><div className="mx-auto max-w-3xl space-y-8">
      <div><h2 className="text-2xl">About the Institute</h2><p className="mt-2">{SITE.positioning}</p><p className="mt-3 text-sm text-slate">{SITE.trust}</p></div>
      <div><h2 className="text-2xl">Logo</h2><div className="mt-3 flex flex-wrap items-center gap-6">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand/logo-shield.png" alt="ISTS Institute shield logo" width={120} className="h-auto" />
        <div className="space-y-2 text-sm"><a href="/brand/logo-shield-lg.webp" download className="block underline">Download large (WebP)</a><a href="/brand/logo-shield.png" download className="block underline">Download PNG</a><p className="text-slate">Do not recolour, crop or imply endorsement.</p></div></div></div>
      <Card><h2 className="text-lg">Media enquiries</h2><p className="mt-2 text-sm">Use the media form. We log every request and reply with our availability.</p><div className="mt-3"><Button href="/collaborate/media">Media enquiry</Button></div></Card>
      <p className="text-xs text-slate">{SITE.nameStatus}</p>
    </div></Section></>);
}
