export type FieldType = "text" | "email" | "textarea" | "select" | "url" | "file";
export type Field = { name: string; label: string; type: FieldType; required?: boolean; options?: string[]; max?: number; help?: string };
export type FormDef = {
  slug: string; title: string; kind: string; purpose: string; eligibility: string; retention: string;
  warning?: string; fields: Field[]; allowFile?: boolean;
};

const ORG: Field[] = [
  { name: "organisation", label: "Organisation", type: "text", required: true, max: 160 },
  { name: "website", label: "Website", type: "url", max: 200 },
];
const NAME: Field[] = [
  { name: "full_name", label: "Full name", type: "text", required: true, max: 120 },
  { name: "email", label: "Email address", type: "email", required: true, max: 200 },
];
const MSG = (label = "Message"): Field => ({ name: "message", label, type: "textarea", required: true, max: 4000 });
const SENS = "Do not include classified, export-controlled, personal, proprietary or confidential material in this form.";

export const FORMS: Record<string, FormDef> = {
  university: { slug: "university", title: "University collaboration", kind: "university", purpose: "Propose a research collaboration between your institution and the Institute.", eligibility: "Recognised universities, colleges and research institutions.", retention: "Retained for up to 3 years after the final decision, then deleted or anonymised.",
    fields: [...NAME, ...ORG, { name: "department", label: "Department", type: "text", max: 160 }, { name: "area", label: "Area of interest", type: "select", required: true, options: ["Future defence technologies", "Internal security & critical infrastructure", "Cybersecurity & digital sovereignty", "AI, robotics & autonomous systems", "Emerging & strategic technologies", "Disaster resilience & humanitarian security", "Strategic policy & future studies"] }, MSG("Proposed collaboration")] },
  researcher: { slug: "researcher", title: "Researcher registration", kind: "researcher", purpose: "Register as a researcher interested in the Institute's work.", eligibility: "Researchers, academics and practitioners working in a relevant field.", retention: "Retained for up to 3 years or until you ask for removal.",
    fields: [...NAME, { name: "affiliation", label: "Current affiliation", type: "text", required: true, max: 160 }, { name: "expertise", label: "Areas of expertise", type: "textarea", required: true, max: 1500 }, { name: "profile_url", label: "Public profile link", type: "url", max: 200 }] },
  "startup-industry": { slug: "startup-industry", title: "Startup, MSME and industry enquiry", kind: "startup-industry", purpose: "Start a conversation about collaboration, research or responsible innovation.", eligibility: "Registered startups, MSMEs and industry organisations.", retention: "Retained for up to 3 years after the final decision.", warning: SENS,
    fields: [...NAME, ...ORG, { name: "stage", label: "Stage", type: "select", options: ["Idea", "Prototype", "Pilot", "Commercial", "Not applicable"] }, MSG("How would you like to collaborate?")] },
  "technology-submission": { slug: "technology-submission", title: "Technology submission", kind: "technology-submission", purpose: "Submit a publicly documented technology for a foundational Observatory review.", eligibility: "Technologies with public documentation. Assessment is an evidence summary, not a certification, procurement endorsement or security clearance.", retention: "Retained for up to 3 years after the final decision.", allowFile: true,
    warning: "Do not submit classified, export-controlled, personal, proprietary or confidential material. For sensitive questions, use the contact page and describe the question in general terms without attaching documents.",
    fields: [...NAME, ...ORG, { name: "technology", label: "Technology name", type: "text", required: true, max: 160 }, { name: "category", label: "Category", type: "text", required: true, max: 120 }, { name: "summary", label: "Public summary", type: "textarea", required: true, max: 3000 }, { name: "public_sources", label: "Links to public documentation", type: "textarea", required: true, max: 2000 }, { name: "claimed_maturity", label: "Your view of maturity (not treated as an assessment)", type: "select", options: ["Concept", "Early Research", "Laboratory Demonstration", "Prototype", "Pilot", "Established Deployment", "Unsure"] }, { name: "attachment", label: "Optional public PDF (max 5 MB)", type: "file" }] },
  fellowship: { slug: "fellowship", title: "Fellowship interest", kind: "fellowship", purpose: "Register interest in the Young Strategic Thinkers Fellowship. No call is open yet, and no stipend is promised.", eligibility: "Early-career researchers. Final eligibility will be published with the call.", retention: "Retained for up to 2 years or until the call closes.",
    fields: [...NAME, { name: "institution", label: "Institution or employer", type: "text", required: true, max: 160 }, { name: "stage", label: "Career stage", type: "select", required: true, options: ["Undergraduate", "Postgraduate", "Doctoral", "Early-career professional"] }, { name: "interest", label: "Research interest", type: "textarea", required: true, max: 2000 }] },
  "event-participation": { slug: "event-participation", title: "Event participation", kind: "event-participation", purpose: "Offer to speak at or take part in an Institute event.", eligibility: "Open to researchers and practitioners. Speakers are published only with written consent.", retention: "Retained for up to 2 years.",
    fields: [...NAME, { name: "affiliation", label: "Affiliation", type: "text", max: 160 }, { name: "topic", label: "Proposed topic", type: "text", required: true, max: 200 }, MSG("Details")] },
  reviewer: { slug: "reviewer", title: "Reviewer application", kind: "reviewer", purpose: "Apply to review Institute publications.", eligibility: "Qualified subject experts with no undeclared conflicts.", retention: "Retained for up to 3 years.",
    fields: [...NAME, { name: "affiliation", label: "Affiliation", type: "text", required: true, max: 160 }, { name: "expertise", label: "Review expertise", type: "textarea", required: true, max: 1500 }, { name: "conflicts", label: "Conflicts of interest to declare (write 'none' if none)", type: "textarea", required: true, max: 1500 }] },
  media: { slug: "media", title: "Media enquiry", kind: "media", purpose: "Contact the Institute for press and media requests.", eligibility: "Journalists and media organisations.", retention: "Retained for up to 2 years.",
    fields: [...NAME, { name: "outlet", label: "Outlet", type: "text", required: true, max: 160 }, { name: "deadline", label: "Deadline", type: "text", max: 80 }, MSG("Enquiry")] },
  contact: { slug: "contact", title: "Contact the Institute", kind: "contact", purpose: "General questions, corrections and sensitive questions.", eligibility: "Anyone.", retention: "Retained for up to 2 years.", warning: SENS,
    fields: [...NAME, { name: "topic", label: "Topic", type: "select", required: true, options: ["General question", "Research", "Collaboration", "Correction or right of reply", "Privacy request", "Sensitive question (describe generally)"] }, MSG()] },
  international: { slug: "international", title: "International research collaboration", kind: "international", purpose: "Propose an international research partnership.", eligibility: "Research institutions and think tanks. Partnerships are subject to legal and export-control review.", retention: "Retained for up to 3 years.",
    fields: [...NAME, ...ORG, { name: "country", label: "Country", type: "text", required: true, max: 80 }, MSG("Proposal")] },
  funding: { slug: "funding", title: "Funding and grants enquiry", kind: "funding", purpose: "Ask about supporting the Institute. Funding is disclosed and does not influence research conclusions.", eligibility: "Foundations, institutions and individuals. Gifts are reviewed against the conflicts and independence policy.", retention: "Retained for up to 7 years for audit purposes.",
    fields: [...NAME, ...ORG, MSG("Enquiry")] },
  careers: { slug: "careers", title: "Careers and internships", kind: "careers", purpose: "Express interest in working or interning with the Institute. No vacancies are currently advertised.", eligibility: "Open to all.", retention: "Retained for up to 1 year.",
    fields: [...NAME, { name: "interest", label: "Type", type: "select", required: true, options: ["Career", "Internship", "Visiting scholar"] }, { name: "background", label: "Background", type: "textarea", required: true, max: 2500 }, { name: "profile_url", label: "Public profile link", type: "url", max: 200 }] },
  "speaker-request": { slug: "speaker-request", title: "Request a speaker or expert", kind: "speaker-request", purpose: "Ask the Institute to suggest a speaker, panellist or subject expert for your event, class or media piece. We reply with options and availability; nothing is promised until confirmed in writing.", eligibility: "Universities, organisers, media and public bodies.", retention: "Retained for up to 2 years.", warning: SENS,
    fields: [...NAME, { name: "organisation", label: "Organisation or event", type: "text", required: true, max: 160 }, { name: "topic", label: "Topic", type: "text", required: true, max: 200 }, { name: "date", label: "Preferred date or period", type: "text", max: 80 }, { name: "format", label: "Format", type: "select", options: ["In person", "Online", "Either"] }, MSG("Details of the audience and what you need")] },
  "course-interest": { slug: "course-interest", title: "Training and course interest", kind: "course-interest", purpose: "Tell us which training you would like. Courses open only when announced; this records interest and is not an enrolment or a payment.", eligibility: "Anyone.", retention: "Retained for up to 2 years.",
    fields: [...NAME, { name: "affiliation", label: "Institution or employer", type: "text", max: 160 }, { name: "topic", label: "Topic or course", type: "text", required: true, max: 200 }, MSG("What would you like to learn, and in which format?")] },
  "investor-briefing": { slug: "investor-briefing", title: "Request an investor briefing", kind: "investor-briefing", purpose: "Ask for an independent briefing on a technology theme or sector. We reply with scope and availability; nothing is promised until confirmed in writing. This is not investment advice.", eligibility: "Investors, advisers, family offices, funds and boards.", retention: "Retained for up to 2 years.", warning: "Do not include confidential deal terms or classified information.",
    fields: [...NAME, { name: "organisation", label: "Fund, firm or organisation", type: "text", required: true, max: 160 }, { name: "theme", label: "Theme of interest", type: "select", required: true, options: ["Hypersonics and propulsion", "Directed energy", "Autonomous and uncrewed systems", "Counter-drone", "AI decision support", "Electronic warfare and spectrum", "Space security", "Maritime and undersea", "Quantum", "Materials and manufacturing", "Cyber defence", "Sensors", "Protective detection", "Procurement and policy", "Other"] }, { name: "stage", label: "Stage focus", type: "select", options: ["Seed or early", "Growth", "Strategic or corporate", "Not sure"] }, MSG("What would you like the briefing to cover?")] },
  "article-pitch": { slug: "article-pitch", title: "Pitch an article", kind: "article-pitch", purpose: "Tell us what you would like to write. If it fits, we invite you to write it on our platform. Every article is reviewed by our editors before it is published.", eligibility: "Researchers, students, practitioners and writers with something useful to say on security, technology and policy.", retention: "Retained for up to 2 years.", warning: "Do not send classified, confidential or export-controlled material.",
    fields: [...NAME, { name: "organisation", label: "Organisation or institution (optional)", type: "text", max: 160 }, { name: "topic", label: "Working title or topic", type: "text", required: true, max: 200 }, { name: "link", label: "Link to a previous piece of your writing (optional)", type: "url", max: 300 }, MSG("Why this topic, and your outline")] },
};
export const FORM_LIST = Object.values(FORMS);
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = ["application/pdf"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export type Validation = { ok: boolean; errors: Record<string, string>; clean: Record<string, string> };

export function validate(form: FormDef, input: Record<string, unknown>): Validation {
  const errors: Record<string, string> = {};
  const clean: Record<string, string> = {};
  for (const f of form.fields) {
    if (f.type === "file") continue;
    const raw = typeof input[f.name] === "string" ? (input[f.name] as string).trim() : "";
    if (!raw) { if (f.required) errors[f.name] = `${f.label} is required.`; continue; }
    if (f.max && raw.length > f.max) { errors[f.name] = `${f.label} must be ${f.max} characters or fewer.`; continue; }
    if (f.type === "email" && !EMAIL.test(raw)) { errors[f.name] = "Enter a valid email address."; continue; }
    if (f.type === "url") { try { const u = new URL(raw); if (!["http:", "https:"].includes(u.protocol)) throw 0; } catch { errors[f.name] = "Enter a full link starting with https://"; continue; } }
    if (f.type === "select" && f.options && !f.options.includes(raw)) { errors[f.name] = "Choose one of the listed options."; continue; }
    clean[f.name] = raw;
  }
  if (input.consent !== "on" && input.consent !== "true") errors.consent = "You must accept the consent and privacy notice to continue.";
  return { ok: Object.keys(errors).length === 0, errors, clean };
}
