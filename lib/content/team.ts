// Founding team shown on the site. Edit names or designations here (or add database profiles in Admin > People).
// Published at the owner's instruction. Written consent and verified designations should be on file for each person.
export type Member = { slug: string; name: string; category: string; designation: string | null; bio: string; photo: string; alt: string };
export const TEAM: Member[] = [
  { slug: "founder", name: "Avdhesh Kumbhar", category: "Founder", designation: "Founder", bio: "Founder of the India Strategic Technology & Security Institute. Leads the Institute's vision and its commitment to independent, evidence-led work on resilience and responsible technology.", photo: "/people/founder.jpg", alt: "Portrait of Avdhesh Kumbhar, Founder" },
];
