// Founding team shown on the site. Edit names or designations here (or add database profiles in Admin > People).
// Published at the owner's instruction. Written consent and verified designations should be on file for each person.
export type Member = { slug: string; name: string; category: string; designation: string | null; bio: string; photo: string; alt: string };
export const TEAM: Member[] = [
  { slug: "founder", name: "Avdhesh Kummar", category: "Founder", designation: "Founder", bio: "Founder of the India Strategic Technology & Security Institute. Leads the Institute's vision and its commitment to independent, evidence-led work on resilience and responsible technology.", photo: "/people/founder.jpg", alt: "Portrait of Avdhesh Kummar, Founder" },
  { slug: "shokin-chauhan", name: "Shokin Chauhan", category: "Advisory Council", designation: null, bio: "Member of the Advisory Council.", photo: "/people/shokin-chauhan.jpg", alt: "Portrait of Shokin Chauhan, Advisory Council" },
  { slug: "mandhir-singh", name: "Col. Mandhir Singh", category: "Advisory Council", designation: null, bio: "Member of the Advisory Council.", photo: "/people/mandhir-singh.jpg", alt: "Portrait of Col. Mandhir Singh, Advisory Council" },
];
