import { notFound } from "next/navigation";
import { PageHeader, Section } from "@/components/ui";
import { getPage } from "@/lib/data";
export const revalidate = 120;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const p = await getPage((await params).slug); return p ? { title: p.seoTitle || p.title, description: p.seoDescription ?? undefined } : {}; }
export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPage((await params).slug); if (!p) notFound();
  return (<><PageHeader title={p.title} /><Section tone="white"><div className="prose-ists">{p.body.split(/\n{2,}/).map((x, i) => <p key={i}>{x}</p>)}</div></Section></>);
}
