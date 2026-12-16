// Founding team shown on the site. Edit names or designations here (or add database profiles in Admin > People).
// Published at the owner's instruction. Written consent and verified designations should be on file for each person.
export type Member = { slug: string; name: string; category: string; designation: string | null; bio: string; photo: string; alt: string };
export const TEAM: Member[] = [
  { slug: "founder", name: "Avdhesh Kumbhar", category: "Founder", designation: "Founder", bio: "Founder of the India Strategic Technology & Security Institute. Leads the Institute's vision and its commitment to independent, evidence-led work on resilience and responsible technology.", photo: "/people/founder.jpg", alt: "Portrait of Avdhesh Kumbhar, Founder" },
  { slug: "shokin-chauhan", name: "Lt Gen Shokin Chauhan, PVSM, AVSM, YSM, SM, VSM, PhD", category: "Advisory Council", designation: "Director, Himalayan Centre for Strategic Studies", bio: "Member of the Advisory Council. Designation as shown on his public LinkedIn profile.", photo: "/people/shokin-chauhan.jpg", alt: "Portrait of Lt Gen Shokin Chauhan, Advisory Council" },
  { slug: "mandhir-singh", name: "Col Mandhir Singh", category: "Advisory Council", designation: "Proprietor, Kiran & Mandhir Associates", bio: "Member of the Advisory Council. Designation as shown on his public LinkedIn profile.", photo: "/people/mandhir-singh.jpg", alt: "Portrait of Col Mandhir Singh, Advisory Council" },
];
