import type { Ref } from "./types.ts";
import { R } from "./refs.ts";

export type Article = {
  slug: string; title: string; subtitle: string; abstract: string; body: { h: string; p: string[] }[];
  division: string; keywords: string[]; refs: Ref[]; type: string;
};
export const ARTICLE_DISCLOSURE =
  "Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.";

export const ARTICLES: Article[] = [
  { slug: "dual-use-technology-responsible-governance", title: "Why Dual-Use Technology Requires Responsible Governance", subtitle: "Civilian innovation and security relevance need transparent criteria",
    abstract: "Technologies developed for civilian purposes can have implications for security, resilience and public services. A responsible assessment begins with the problem being addressed, the maturity of the technology, its evidence base, safety implications and the legal environment. It should not assume that every civilian innovation is suitable for security use. Transparent criteria, independent review, human accountability and clear limits are essential.",
    body: [
      { h: "What dual-use means", p: ["'Dual-use' describes technology, knowledge or equipment that can serve both civilian and security purposes. Many general-purpose technologies, from sensors to software, fall into this category. The term describes a possibility, not a verdict."] },
      { h: "A governance checklist", p: ["Good governance asks a short sequence of questions. What problem is being solved? What evidence supports the claim? How mature is the technology? What could go wrong, and who is accountable? Which laws and licences apply, including export controls where relevant? Who reviews the answers independently?", "Governance also includes limits. Some applications should be declined, and an institution that cannot say no is not exercising governance."] },
      { h: "Why transparency helps", p: ["Publishing criteria lets innovators, universities and the public understand how decisions are made. It reduces the risk of ad hoc judgments and supports trust between researchers and authorised institutions."] },
    ], division: "strategic-policy-geopolitics-future-studies", keywords: ["dual-use", "governance", "assessment"], refs: [R.drdoTot, R.idex, R.oecdAI], type: "public-explainer" },
  { slug: "india-security-technology-landscape-2035", title: "India's Security Technology Landscape: Questions for 2035", subtitle: "A framing note for long-term foresight",
    abstract: "Long-term security foresight should examine interconnected systems rather than isolated devices. AI, cyber resilience, space services, communications, semiconductors, energy systems, materials and human capability all influence national resilience. A credible landscape review should map dependencies, research capacity, supply chains, standards, skills and institutional coordination using public evidence and clearly stated uncertainty.",
    body: [
      { h: "From devices to systems", p: ["Individual technologies rarely determine outcomes on their own. Their effect depends on the systems around them: power supply, networks, skills, standards, regulation and the institutions that operate them."] },
      { h: "Questions a landscape review should ask", p: ["Which capabilities are domestic, which depend on partners, and how well is that documented? Where do standards and skills create bottlenecks? How are research outputs translated into deployable products? What would early warning of a weakening dependency look like?", "Each question should come with a stated source, a confidence level and an account of what is unknown."] },
      { h: "Stating uncertainty", p: ["Foresight is not prediction. Scenarios, ranges and explicit assumptions are more useful to decision makers than a single confident forecast."] },
    ], division: "strategic-policy-geopolitics-future-studies", keywords: ["foresight", "2035", "landscape"], refs: [R.ism, R.nqm, R.indiaAI], type: "public-explainer" },
  { slug: "critical-infrastructure-resilience-before-crisis", title: "Critical Infrastructure Resilience Begins Before a Crisis", subtitle: "Preparation, continuity and learning",
    abstract: "Resilience is the ability to prepare for disruption, maintain essential services, recover safely and learn. Effective programmes combine asset governance, risk assessment, continuity planning, incident communication, supplier oversight, workforce training and regular exercises. Technology can support these processes, but governance and accountability remain decisive.",
    body: [
      { h: "Four capabilities", p: ["Prepare, absorb, recover and adapt. Each needs owners, resources and measures. Organisations that only plan for recovery often discover too late that they cannot absorb a disruption."] },
      { h: "Practical building blocks", p: ["An up-to-date asset inventory; a documented risk assessment; continuity and communication plans; supplier and dependency mapping; trained staff; and exercises that test the plans and feed lessons back into them."] },
      { h: "Accountability", p: ["Boards and senior leaders carry responsibility for resilience. Technology tools help, but they do not substitute for clear ownership."] },
    ], division: "internal-security-critical-infrastructure", keywords: ["critical infrastructure", "resilience", "continuity"], refs: [R.nistCSF, R.ndma, R.sendai], type: "public-explainer" },
  { slug: "human-oversight-ai-high-impact-settings", title: "Human Oversight in Artificial Intelligence for High-Impact Settings", subtitle: "Making oversight meaningful, not symbolic",
    abstract: "AI systems used in high-impact settings require clear accountability, suitable human review, documented limitations, testing, monitoring and routes to challenge decisions. Human oversight must be meaningful rather than symbolic: reviewers need relevant information, authority to intervene and the ability to stop unsafe use.",
    body: [
      { h: "Why oversight fails", p: ["Oversight becomes symbolic when reviewers lack time, information or authority, when they over-trust automated output, or when intervening is discouraged. A human 'in the loop' who cannot change the outcome is not oversight."] },
      { h: "What meaningful oversight needs", p: ["Documented intended use and limitations; training for reviewers; clear escalation and stop procedures; monitoring of performance after deployment; and a route for affected people to seek review.", "Organisations should also record who is accountable when a system fails."] },
    ], division: "ai-robotics-autonomous-systems", keywords: ["AI", "oversight", "accountability"], refs: [R.nistAI, R.oecdAI], type: "public-explainer" },
  { slug: "cybersecurity-institutional-responsibility", title: "Cybersecurity as an Institutional Responsibility", subtitle: "Beyond the IT department",
    abstract: "Cyber resilience is not only an IT function. Leadership, procurement, staff awareness, asset inventories, access controls, backups, incident response and supplier management all contribute. Organisations should use authorised security testing, maintain response contacts and follow applicable reporting requirements.",
    body: [
      { h: "Where responsibility sits", p: ["Executives set risk appetite and fund controls. Procurement decides which suppliers are trusted. Managers shape staff behaviour. IT operates controls. Each role needs defined duties."] },
      { h: "Foundations", p: ["Know your assets; limit access; keep tested backups; train staff; plan and practise incident response; and manage supplier risk. Security testing should always be authorised and scoped."] },
      { h: "Reporting obligations", p: ["Obligations may apply to incident reporting and personal-data breaches. Organisations should confirm current requirements with qualified advisers and keep response contacts up to date."] },
    ], division: "cybersecurity-digital-sovereignty", keywords: ["cybersecurity", "governance", "incident response"], refs: [R.nistCSF, R.certin, R.dpdp, R.iso27001], type: "public-explainer" },
  { slug: "universities-startups-partners-responsible-innovation", title: "Universities and Startups as Partners in Responsible Innovation", subtitle: "Designing collaboration that can be trusted",
    abstract: "Universities contribute research depth and talent; startups contribute speed and experimentation; industry contributes scale and deployment experience. Effective collaboration needs clearly defined research questions, IP terms, safety review, transparent selection, milestone governance and realistic routes to validation.",
    body: [
      { h: "Agree the basics early", p: ["Define the research question, ownership of intellectual property, publication rights, data handling, and what happens if milestones slip."] },
      { h: "Build in review", p: ["Safety and ethics review should happen before work begins, not after results arrive. Selection of partners should be transparent, with conflicts declared."] },
      { h: "Plan for validation", p: ["A prototype is not a product. Partners should agree on independent testing, evidence standards and the route to any eventual lawful deployment."] },
    ], division: "future-defence-technologies", keywords: ["collaboration", "startups", "universities"], refs: [R.drdoTot, R.idex], type: "public-explainer" },
  { slug: "technology-readiness-what-a-maturity-label-tells-us", title: "Technology Readiness: What a Maturity Label Can and Cannot Tell Us", subtitle: "Reading maturity bands responsibly",
    abstract: "A maturity label is a structured description of evidence, not a guarantee of performance. Assessment should record the environment tested, independent validation, limitations, reproducibility, safety considerations and gaps between demonstration and deployment. Claims should never exceed the available evidence.",
    body: [
      { h: "Where readiness levels come from", p: ["Technology readiness levels were developed in the space sector and later standardised and adapted across industries. They offer a common vocabulary, not a measure of quality."] },
      { h: "The Institute's approach", p: ["The Observatory uses six bands: Concept, Early Research, Laboratory Demonstration, Prototype, Pilot and Established Deployment. Where evidence is insufficient it records 'Not independently assessed' rather than guessing."] },
      { h: "Reading a label", p: ["Ask what environment was tested, who tested it, whether results were reproduced, and what separates the demonstration from real use."] },
    ], division: "emerging-strategic-technologies", keywords: ["maturity", "TRL", "assessment"], refs: [R.iso16290, R.bis], type: "public-explainer" },
  { slug: "disaster-technology-designed-around-people", title: "Disaster Technology Must Be Designed Around People", subtitle: "Early warning to recovery",
    abstract: "Early warning, resilient communications, mapping, logistics and accessible public information can improve disaster response. Systems must account for power and connectivity failures, language, disability access, privacy, local knowledge, maintenance and coordination with authorised responders.",
    body: [
      { h: "Design for failure", p: ["Disasters disrupt power and networks, so tools need offline modes, low-bandwidth options and fallbacks that communities already understand."] },
      { h: "Design for everyone", p: ["Alerts should work across languages and literacy levels, and for people with disabilities. Local knowledge should shape systems, not follow them."] },
      { h: "Coordinate and protect", p: ["Technology should fit within the plans of authorised responders. Data collected in emergencies needs clear limits on use, sharing and retention."] },
    ], division: "disaster-resilience-humanitarian-security", keywords: ["disaster", "early warning", "accessibility"], refs: [R.sendai, R.ndma], type: "public-explainer" },
];
