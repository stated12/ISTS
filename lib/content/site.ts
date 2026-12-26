export const SITE = {
  name: "India Strategic Technology & Security Institute",
  short: "ISTS Institute",
  descriptor: "Defence • Internal Security • Dual-Use Technology",
  tagline: "Strategic Foresight • Security Innovation • Responsible Technology",
  nameStatus:
    "Working name. The Institute's name, domain, legal entity and trademark are subject to checks that have not yet been completed.",
  positioning:
    "An independent, research-led Indian institution examining the technologies, policies and partnerships shaping future defence, internal security and national resilience. The Institute convenes researchers, universities, industry and public-policy practitioners to produce evidence-based analysis and support responsible innovation.",
  trust:
    "The Institute is independent and non-governmental unless a formal relationship is documented and approved for publication. It does not imply government recognition, endorsement, procurement authority, classified access, military affiliation or official representation.",
  mission:
    "To strengthen India's strategic understanding and responsible adoption of emerging technologies through rigorous research, technology foresight, policy dialogue, academic collaboration and transparent engagement with the innovation ecosystem.",
  vision:
    "A resilient India equipped with the knowledge, institutions, talent and responsible technology ecosystem required to anticipate future security challenges and convert legitimate innovation into public value.",
  footer:
    "ISTS Institute is an independent research initiative. Views expressed in its publications belong to their authors and do not represent the position of any government, armed force, law-enforcement agency, university, company or other institution unless explicitly stated with documented authorisation.",
  notAgency:
    "The Institute is not a government agency, regulator, procurement authority, certification body, security-clearance provider or emergency-response service.",
};

export const PRINCIPLES = [
  "Research independence and intellectual honesty.",
  "Constitutional values, rule of law and respect for human rights.",
  "Civilian protection, safety, accountability and meaningful human oversight.",
  "Evidence, peer review, transparent sourcing and correction of errors.",
  "Responsible dual-use analysis and strict legal compliance.",
  "Non-partisanship, conflict-of-interest disclosure and financial transparency.",
  "No collection, solicitation or publication of classified or unlawfully obtained information.",
];

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };
export const NAV: NavItem[] = [
  { label: "About", href: "/about", children: [
    { label: "Overview", href: "/about" }, { label: "Mission & Vision", href: "/about/mission-vision" },
    { label: "Governance", href: "/about/governance" }, { label: "Strategic Advisors", href: "/advisors" }, { label: "Ethics & Independence", href: "/about/ethics-independence" },
    { label: "Annual Reports", href: "/about/annual-reports" }, { label: "Contact", href: "/contact" } ] },
  { label: "Investors", href: "/investors", children: [
    { label: "Investor overview", href: "/investors" }, { label: "Technology watchlist", href: "/investors/watchlist" }, { label: "Technology submissions", href: "/investors/submissions" },
    { label: "Diligence framework", href: "/investors/diligence" }, { label: "Investor courses", href: "/training#investors" }, { label: "Request a briefing", href: "/collaborate/investor-briefing" } ] },
  { label: "Research", href: "/research", children: [
    { label: "Research Divisions", href: "/research" }, { label: "Research Agenda", href: "/research/agenda" },
    { label: "Projects", href: "/research/projects" }, { label: "Research Methods", href: "/research/methods" } ] },
  { label: "Observatory", href: "/observatory", children: [
    { label: "Explore Technologies", href: "/observatory" }, { label: "Submit a Technology", href: "/collaborate/technology-submission" },
    { label: "Assessment Methodology", href: "/observatory/methodology" } ] },
  { label: "Publications", href: "/publications", children: [
    { label: "All Publications", href: "/publications" }, { label: "Research Papers", href: "/publications?type=research-paper" },
    { label: "Policy Briefs", href: "/publications?type=policy-brief" }, { label: "Working Papers", href: "/publications?type=working-paper" },
    { label: "Strategic Reports", href: "/publications?type=strategic-report" }, { label: "Annual Flagship Report", href: "/programmes/india-future-security-review" },
    { label: "Expert Perspectives", href: "/publications?type=expert-perspective" } ] },
  { label: "People", href: "/people" },
  { label: "Programmes", href: "/programmes", children: [
    { label: "All programmes", href: "/programmes" }, { label: "Classroom admissions (12 Jan 2027)", href: "/classes" }, { label: "Defence MBA (12 weeks, free)", href: "/programmes/defence-mba" }, { label: "Free courses (50)", href: "/training" } ] },
  { label: "Classes · Apply", href: "/classes" },
  { label: "Defence MBA", href: "/programmes/defence-mba" },
  { label: "Collaborate", href: "/collaborate", children: [
    { label: "Universities", href: "/collaborate/university" }, { label: "Startups & MSMEs", href: "/collaborate/startup-industry" },
    { label: "Industry", href: "/collaborate/startup-industry" }, { label: "Researchers", href: "/collaborate/researcher" },
    { label: "International Research", href: "/collaborate/international" }, { label: "Funding & Grants", href: "/collaborate/funding" } ] },
  { label: "Events", href: "/events" },
  { label: "Courses", href: "/training", children: [
    { label: "All 50 free courses", href: "/training" }, { label: "Defence MBA starter (12 weeks)", href: "/programmes/defence-mba" },
    { label: "For students", href: "/training#students" }, { label: "For investors", href: "/training#investors" }, { label: "For everyone", href: "/training#everyone" } ] },
  { label: "Support", href: "/support", children: [{ label: "Membership & donations", href: "/support" }, { label: "Newsletter", href: "/newsletter" }, { label: "Request a speaker", href: "/collaborate/speaker-request" }, { label: "Experts", href: "/experts" }, { label: "Press kit", href: "/press" }, { label: "हिन्दी", href: "/hi" }] },
  { label: "News", href: "/news" },
  { label: "Articles", href: "/articles" },
  { label: "Join Us", href: "/join" },
];

export const HOME_PANELS = [
  { title: "Research that informs", body: "Independent analysis, policy briefs and evidence-led reports.", href: "/research" },
  { title: "Technology with responsibility", body: "Civilian applications, security implications, safeguards and maturity assessment.", href: "/observatory" },
  { title: "People and institutions", body: "Connecting universities, researchers, startups, industry and experienced practitioners.", href: "/collaborate" },
  { title: "Dialogue across disciplines", body: "Convening credible conversations on India's future security and resilience.", href: "/programmes/future-security-dialogues" },
];

export const HOME_INTRO = [
  "Security challenges are changing as artificial intelligence, cyber systems, space infrastructure, advanced materials, robotics, communications and other technologies reshape the strategic environment. Understanding these changes requires more than technology enthusiasm: it requires evidence, policy insight, ethical judgment and collaboration across disciplines.",
  "ISTS Institute brings together researchers, universities, technology developers, industry and policy practitioners to examine emerging developments, assess their implications and encourage responsible innovation. Our work is designed to inform public understanding and constructive dialogue, not to replace authorised government, defence or law-enforcement institutions.",
];

export const FAQS = [
  { q: "Is the Institute a government body?", a: "No. ISTS Institute is an independent research initiative. It is not a government agency, regulator, procurement authority, certification body or emergency-response service, and it does not imply any official relationship unless one is documented and published." },
  { q: "Does the Institute work with classified material?", a: "No. The Institute works only with public-domain sources and lawfully shared information. It does not solicit, store or publish classified, export-controlled or unlawfully obtained material, and it does not operate a classified repository." },
  { q: "Can I submit a technology for assessment?", a: "Yes, through the technology submission form, which accepts publicly documented technologies only. An assessment is an evidence summary. It is not a certification, a procurement endorsement or a security clearance." },
  { q: "How are publications reviewed?", a: "Substantive research receives documented editorial review, and technical claims receive qualified review. Funding, sponsorship and conflicts of interest are disclosed, and corrections are published with a visible notice." },
  { q: "Who sits on the councils and committees?", a: "Appointments are to be announced. A person is published only after giving written consent and having their designation and affiliation verified." },
  { q: "How do I raise a sensitive question?", a: "Use the contact page and describe the question in general terms. Do not send sensitive, classified or personal documents through the website or by email." },
];
