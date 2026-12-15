export const NOTICE_VERSION = "2026-12-14-v1";
export type LegalPage = { slug: string; title: string; summary: string; sections: { h: string; p: string[] }[] };

export const CONSENT_TEXT =
  "I consent to the Institute processing the information in this form to handle my enquiry or application, as described in the Privacy Notice. I understand I can ask for access, correction or erasure at any time through the contact page.";

export const LEGAL: LegalPage[] = [
  { slug: "privacy", title: "Privacy Notice", summary: "What we collect, why, how long we keep it and how to exercise your rights.",
    sections: [
      { h: "Status of this notice", p: ["This notice was drafted as a starting point and has not yet been reviewed by Indian legal counsel. It must be reviewed against the Digital Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025, including their phased commencement, before launch."] },
      { h: "What we collect", p: ["Only what a form asks for: contact details, organisational details and the text you provide. Optional files are limited to public PDFs of up to 5 MB. We do not ask for sensitive personal data, and you should not send it."] },
      { h: "Why we collect it", p: ["To respond to your enquiry, assess your application, send you an acknowledgement and status updates, and keep an audit record of decisions."] },
      { h: "Retention", p: ["Each form states its retention period. After that period we delete or anonymise the record unless the law requires otherwise."] },
      { h: "Who sees it", p: ["Authorised Institute staff and assigned reviewers, who are bound by confidentiality and conflict-of-interest rules. Our processors are the hosting, database and email providers named in our operational documentation."] },
      { h: "Your rights", p: ["You may ask to access, correct or erase your information, withdraw consent, or raise a grievance, using the contact page and choosing 'Privacy request'. We will respond within the period set by applicable law."] },
      { h: "Breaches", p: ["If a personal-data breach occurs we will follow our incident procedure and notify affected people and authorities as the law requires."] },
    ] },
  { slug: "terms", title: "Terms of Use", summary: "Rules for using this website and its content.",
    sections: [
      { h: "Use of the site", p: ["The site provides information about the Institute's research and programmes. You agree not to misuse it, attempt unauthorised access or submit unlawful, classified or export-controlled material."] },
      { h: "Content and licence", p: ["Unless a publication states otherwise, all rights are reserved. You may quote short extracts with attribution. Views expressed belong to authors, not to any government or institution."] },
      { h: "No reliance", p: ["Observatory profiles and publications are foundational research material. They are not technical certification, legal advice, investment advice or procurement recommendations."] },
      { h: "Changes", p: ["We may update these terms. The date of the current version is shown in the footer notice version."] },
    ] },
  { slug: "disclaimer", title: "Independence and Disclaimer", summary: "What the Institute is and is not.",
    sections: [
      { h: "Independence", p: ["ISTS Institute is an independent research initiative. It is non-governmental unless a formal relationship is documented and approved for publication."] },
      { h: "What it is not", p: ["The Institute is not a government agency, regulator, procurement authority, certification body, security-clearance provider or emergency-response service. It does not hold classified information and does not imply government recognition, endorsement, military affiliation or official representation."] },
      { h: "Name status", p: ["The Institute's name is a working name. Name, domain, legal entity and trademark checks have not yet been completed."] },
      { h: "Emergencies", p: ["For emergencies, contact the relevant authorities directly. Do not use this website."] },
    ] },
  { slug: "research-ethics", title: "Research Ethics and Safeguards", summary: "The limits the Institute places on its own work.",
    sections: [
      { h: "What we will not do", p: ["We will not solicit, store or publish classified, export-controlled, personal, unlawfully obtained or operationally dangerous material. We do not publish weapon construction, targeting, evasion, tactical or offensive cyber guidance, and we do not create a classified repository."] },
      { h: "Dual-use review", p: ["Proposals are screened for dual-use risk. Work is declined where it would facilitate harm, and the Ethics, Security & Compliance Committee reviews sensitive cases once constituted."] },
      { h: "Disclosure", p: ["Funding, sponsorship, conflicts of interest and relevant affiliations are disclosed. Where AI assistance is material to a publication, we say so, and a named human author remains accountable."] },
    ] },
  { slug: "editorial-policy", title: "Editorial Policy and Corrections", summary: "How we review, label and correct what we publish.",
    sections: [
      { h: "Review", p: ["All substantive research receives documented editorial review, and technical claims receive qualified review."] },
      { h: "Fact, analysis and opinion", p: ["Publications distinguish fact, analysis, opinion, scenario and recommendation. Citations are traceable; we do not publish invented citations or unattributed AI-generated text."] },
      { h: "Corrections, retractions and right of reply", p: ["Errors are corrected with a visible notice. Material found to be unreliable may be retracted with an explanation. People and organisations named in our work may request a right of reply through the contact page."] },
      { h: "Seed material", p: ["Introductory explainers and Observatory profiles published at launch are foundational editorial material awaiting independent peer review, and are labelled as such."] },
    ] },
  { slug: "refunds", title: "Payments and Refunds", summary: "How online payments, receipts and refunds work.",
    sections: [
      { h: "Status of this policy", p: ["Drafted as a starting point and not yet reviewed by Indian counsel. The Institute's legal form, tax-exemption status (such as 80G or 12A) and any FCRA status have not been confirmed. Until confirmed, no receipt is a tax-exemption certificate, and the Institute does not accept foreign contributions through this site."] },
      { h: "Payments", p: ["Payments are processed by Razorpay. We never see or store your card, UPI or bank details. We record your name, email, amount, payment status and the provider's order and payment identifiers to issue a receipt and keep financial records."] },
      { h: "Donations and memberships", p: ["Donations support the Institute's work and do not buy influence over research conclusions. Funders are disclosed as described in the Ethics and Independence page. Membership benefits are those stated on the plan at the time of purchase."] },
      { h: "Refunds", p: ["If you paid in error or were charged twice, write to us through the contact page within 14 days with your reference and we will review a refund to the original payment method. Refunds are at the Institute's discretion unless the law requires otherwise."] },
      { h: "Receipts", p: ["A receipt is emailed after a confirmed payment. It acknowledges payment only."] },
    ] },
  { slug: "newsletter", title: "Newsletter Notice", summary: "What you receive if you subscribe, and how to leave.",
    sections: [
      { h: "What you receive", p: ["Occasional updates on publications, events and programmes. We use double opt-in: you must confirm by clicking a link we email you before anything is sent."] },
      { h: "Leaving", p: ["Every email carries an unsubscribe link that takes effect immediately. We keep only the minimum record that you unsubscribed so that we do not email you again."] },
    ] },
  { slug: "accessibility", title: "Accessibility Statement", summary: "Our target and how to report a barrier.",
    sections: [
      { h: "Target", p: ["We aim for WCAG 2.2 level AA. The site supports keyboard navigation, visible focus, semantic headings, form labels, error summaries and reduced motion."] },
      { h: "Status", p: ["A full audit against WCAG 2.2 AA has not yet been completed. If you find a barrier, tell us through the contact page and we will respond."] },
    ] },
];
