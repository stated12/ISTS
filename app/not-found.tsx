import { PageHeader, Section, Button } from "@/components/ui";
export const metadata = { title: "Page not found" };
export default function NotFound() { return (<><PageHeader title="Page not found" lead="The page you asked for does not exist or has moved." /><Section tone="white"><div className="flex gap-3"><Button href="/">Home</Button><Button href="/search" variant="ghost">Search</Button></div></Section></>); }
