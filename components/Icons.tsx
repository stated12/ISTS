const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ICONS: Record<string, React.ReactNode> = {
  "future-defence-technologies": <><path {...P} d="M12 2l2 7 8 4v2l-8-2-1 6 3 2v1l-4-1-4 1v-1l3-2-1-6-8 2v-2l8-4z" /></>,
  "internal-security-critical-infrastructure": <><path {...P} d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" /><path {...P} d="M8.5 12l2.5 2.5L16 9.5" /></>,
  "cybersecurity-digital-sovereignty": <><rect {...P} x="5" y="11" width="14" height="10" rx="2" /><path {...P} d="M8 11V8a4 4 0 018 0v3" /><circle {...P} cx="12" cy="16" r="1.2" /></>,
  "ai-robotics-autonomous-systems": <><rect {...P} x="5" y="8" width="14" height="11" rx="3" /><path {...P} d="M12 8V4M9 4h6" /><circle {...P} cx="9.5" cy="13" r="1.2" /><circle {...P} cx="14.5" cy="13" r="1.2" /><path {...P} d="M10 16.5h4" /></>,
  "emerging-strategic-technologies": <><rect {...P} x="7" y="7" width="10" height="10" rx="1.5" /><rect {...P} x="10" y="10" width="4" height="4" /><path {...P} d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" /></>,
  "disaster-resilience-humanitarian-security": <><circle {...P} cx="12" cy="12" r="9" /><path {...P} d="M12 7v10M7 12h10" /></>,
  "strategic-policy-geopolitics-future-studies": <><circle {...P} cx="12" cy="12" r="9" /><path {...P} d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  research: <><path {...P} d="M4 5h7a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-7a2 2 0 00-2 2v13a2 2 0 012-2h7z" /></>,
  observatory: <><circle {...P} cx="11" cy="11" r="6" /><path {...P} d="M20 20l-4.5-4.5M11 8v3l2 1.5" /></>,
  people: <><circle {...P} cx="9" cy="8" r="3" /><path {...P} d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6" /><circle {...P} cx="17" cy="9" r="2.3" /><path {...P} d="M16 14c3 0 5 2 5 5" /></>,
  dialogue: <><path {...P} d="M4 5h16v10H9l-5 4z" /><path {...P} d="M8 9h8M8 12h5" /></>,
};
export function DivisionIcon({ slug, className = "h-7 w-7" }: { slug: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{ICONS[slug] ?? ICONS.research}</svg>;
}
