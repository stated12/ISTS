import type { Ref } from "./types.ts";
import { R } from "./refs.ts";

export type Division = {
  slug: string; name: string; summary: string; description: string;
  questions: string[]; outputs: string; programmes: string[]; reading: Ref[]; topics: string[];
};
const OUT = "Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.";

export const DIVISIONS: Division[] = [
  { slug: "future-defence-technologies", name: "Future Defence Technologies",
    summary: "Public-domain study of aerospace, space systems, materials, simulation and sensors.",
    description: "Studies the strategic, industrial, policy and resilience implications of aerospace, space systems, advanced materials, simulation, sensors and emerging defence technologies. The division focuses on public-domain research, technology trends, industrial ecosystems, safety, governance and lawful innovation pathways.",
    questions: ["Which technology trends are most likely to shape India's industrial and research ecosystem over the next decade?", "How do technology transfer and procurement policies affect lawful innovation pathways for universities and startups?", "What evidence exists on the maturity and safety of emerging aerospace and sensing technologies?", "Which public research gaps limit informed policy debate?"],
    outputs: OUT, programmes: ["dual-use-technology-translation-initiative", "india-future-security-review"], reading: [R.drdoTot, R.idex, R.isro, R.inspace], topics: ["space resilience", "dual-use governance"] },
  { slug: "internal-security-critical-infrastructure", name: "Internal Security & Critical Infrastructure",
    summary: "Policy research on public safety, infrastructure resilience and crisis coordination.",
    description: "Examines public safety, critical infrastructure resilience, emergency preparedness, secure public systems, crisis coordination and the societal impacts of technology. Research is policy-oriented and does not provide operational targeting, surveillance or enforcement playbooks.",
    questions: ["What governance arrangements help operators of essential services maintain continuity during disruption?", "How should technology be assessed for public-safety use while protecting civil liberties?", "What does evidence say about exercising and learning from incidents?", "How can supplier and dependency risks be made visible to decision makers?"],
    outputs: OUT, programmes: ["future-security-dialogues", "technology-readiness-policy-assessment"], reading: [R.nistCSF, R.ndma, R.certin], topics: ["critical infrastructure"] },
  { slug: "cybersecurity-digital-sovereignty", name: "Cybersecurity & Digital Sovereignty",
    summary: "Defensive, authorised research on cyber resilience, data governance and AI security.",
    description: "Explores cyber resilience, secure digital infrastructure, identity protection, data governance, AI security, incident preparedness and institutional capacity. The division promotes defensive, authorised and responsible cybersecurity research only.",
    questions: ["How can small organisations reach a credible baseline of cyber resilience?", "What are the governance implications of the Digital Personal Data Protection framework for research and industry?", "How should incident reporting obligations be understood and practised?", "What security considerations arise when AI systems are deployed in public services?"],
    outputs: OUT, programmes: ["indian-responsible-technology-challenge", "technology-readiness-policy-assessment"], reading: [R.nistCSF, R.certin, R.certin2, R.dpdp, R.iso27001], topics: ["cyber resilience", "AI assurance"] },
  { slug: "ai-robotics-autonomous-systems", name: "Artificial Intelligence, Robotics & Autonomous Systems",
    summary: "AI assurance, human oversight and robotics governance for civilian applications.",
    description: "Studies AI assurance, reliability, human oversight, robotics governance, safety engineering, accountability, evaluation and civilian applications. It does not develop or provide instructions for weaponisation or autonomous harmful action.",
    questions: ["What makes human oversight meaningful rather than symbolic in high-impact settings?", "How should AI systems be evaluated and monitored after deployment?", "What liability and accountability questions arise from robotic systems used in civilian response?", "Which assurance practices are practical for Indian startups and public bodies?"],
    outputs: OUT, programmes: ["technology-readiness-policy-assessment", "women-in-security-technology"], reading: [R.nistAI, R.oecdAI, R.indiaAI], topics: ["AI assurance"] },
  { slug: "emerging-strategic-technologies", name: "Emerging & Strategic Technologies",
    summary: "Quantum, semiconductors, photonics, communications, biotechnology and manufacturing.",
    description: "Tracks quantum technologies, semiconductors, photonics, advanced communications, sensors, biotechnology and advanced manufacturing. Research considers supply chains, standards, talent, investment, strategic dependencies and responsible adoption.",
    questions: ["Which strategic dependencies in electronics and advanced manufacturing are best documented, and which are not?", "What is a realistic maturity timeline for quantum technologies and the cryptographic transition?", "How do standards and skills shape domestic capacity?", "What biosafety and oversight practices accompany advanced biotechnology research?"],
    outputs: OUT, programmes: ["dual-use-technology-translation-initiative", "india-future-security-review"], reading: [R.ism, R.nqm, R.nistPQC, R.bis], topics: ["quantum", "semiconductors"] },
  { slug: "disaster-resilience-humanitarian-security", name: "Disaster Resilience & Humanitarian Security",
    summary: "Early warning, resilient communications and technology for humanitarian response.",
    description: "Studies early warning, emergency logistics, resilient communications, search-and-rescue support, public health preparedness and technology for humanitarian response. Work prioritises civilian protection and interoperability.",
    questions: ["How do warning systems perform when power and connectivity fail?", "How can accessibility and language needs be built into public alerts?", "What interoperability barriers affect coordination between agencies and volunteers?", "How should privacy be protected in disaster data sharing?"],
    outputs: OUT, programmes: ["future-security-dialogues", "indian-responsible-technology-challenge"], reading: [R.sendai, R.ndma, R.isro], topics: ["disaster technology"] },
  { slug: "strategic-policy-geopolitics-future-studies", name: "Strategic Policy, Geopolitics & Future Studies",
    summary: "Strategic autonomy, technology competition, supply chains and foresight scenarios.",
    description: "Examines strategic autonomy, international technology competition, policy frameworks, supply-chain resilience, international cooperation, foresight scenarios and the implications of technological change for India's long-term interests.",
    questions: ["How should uncertainty be stated in long-range technology foresight?", "What do public sources show about supply-chain concentration in critical technologies?", "How do international norms and export-control regimes shape research collaboration?", "Which policy instruments have supported domestic technology capacity, and with what evidence of effect?"],
    outputs: OUT, programmes: ["india-future-security-review", "young-strategic-thinkers-fellowship"], reading: [R.oecdAI, R.meity, R.ism], topics: ["dual-use governance"] },
];
