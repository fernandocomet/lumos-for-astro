/**
 * Content for /consultancy/. Source copy: assets-src/consultancy-copy.md.
 * Local data, not Sanity: Consultancy isn't a service and doesn't appear in ServicesGrid.
 * American spelling, like the rest of the site.
 */
import type { LocalMedia, MediaRatio, SectionButton } from "@/components/sections/types.ts";
import type { StatItem } from "@/components/sections/Stats.astro";
import type { FaqItem } from "@/components/sections/FAQAccordion.astro";
import { socialLinks } from "./navigation.ts";

import heroImg from "@/assets/consultancy/hero.jpg";
import problemImg from "@/assets/consultancy/the-problem.jpg";
import commsImg from "@/assets/consultancy/communications-content-strategy.jpg";
import knowledgeImg from "@/assets/consultancy/knowledge-management-research.jpg";
import aiAdoptionImg from "@/assets/consultancy/responsible-ai-adoption.jpg";
import howImg from "@/assets/consultancy/how-i-work.jpg";
import judgementImg from "@/assets/consultancy/ai-with-judgement.png";
import backgroundImg from "@/assets/consultancy/background-portrait.jpg";

/** Same contact channel as the rest of the site (LinkedIn). No email in code. */
const contactHref = socialLinks.find((l) => l.label === "LinkedIn")!.href;

// Photos are decorative (alt="") except the portrait.
const img = (src: ImageMetadata, alt: string) => ({ kind: "local", src, alt }) satisfies LocalMedia;

export const consultancySeo = {
  path: "/consultancy/",
  title: "Communications, Knowledge & Research | Fernando Comet",
  description:
    "Communications, knowledge management and research for digital transformation programs, with responsible AI. Remote, in English and Spanish.",
  ogTitle: "Communications, Knowledge & Research for Digital Transformation",
  serviceName: "Communications, Knowledge & Research Consultancy",
  breadcrumb: "Consultancy",
  serviceType: "Communications, knowledge management and research consultancy",
  areaServed: "Worldwide",
  availableLanguage: ["en", "es"],
  audience: ["Development banks", "International organizations", "Governments"],
  catalogName: "Consultancy services",
};

/** Consultancy topics, added to the site Person's knowsAbout. */
export const consultancyTopics = [
  "Content strategy",
  "Knowledge management",
  "Applied research",
  "Responsible AI adoption",
  "Digital transformation",
];

export const consultancyHero = {
  tag: "Consultancy",
  title: "Communications, knowledge & research for digital transformation",
  text: "I help digital transformation and development programs capture what they learn, explain what they do and build the AI tools that put that knowledge to work — for development banks, international organizations, governments and the teams that work with them.",
  image: img(heroImg, ""),
  buttons: [
    { label: "Let's talk", href: contactHref, external: true, emphasis: "primary" },
    { label: "See services", href: "#services", emphasis: "secondary" },
  ] satisfies SectionButton[],
};

/** Entry product of a service. Feeds the "Start with" paragraph and the Offer in the JSON-LD. */
export interface ConsultancyOffer {
  name: string;
  description: string;
}
const startWith = (o: ConsultancyOffer) => `Start with: ${o.name}. ${o.description}`;
const offerComms: ConsultancyOffer = {
  name: "Communications Diagnostic",
  description: "In about a week: a review of what exists, team interviews, audiences and key messages, and a prioritized six-month plan.",
};
const offerLessons: ConsultancyOffer = {
  name: "Lessons Learned Sprint",
  description: "In about two weeks, from 10 to 30 reports to a structured lessons base, an executive synthesis and two or three publishable cases.",
};
const offerWorkshop: ConsultancyOffer = {
  name: "AI Workshop",
  description: "Half a day or a full day, built on your own use case, with a basic responsible-use guide. Or go further with a 4–8 week AI Adoption Program.",
};

export interface ConsultancySection {
  id?: string;
  tag: string;
  title: string;
  text: string[];
  list?: string[];
  ordered?: boolean;
  button?: SectionButton;
  /** Set on the three service sections: the entry product. */
  offer?: ConsultancyOffer;
  image: LocalMedia;
  /** Fixed crop ratio (MediaText option), e.g. for portrait photos. */
  ratio?: MediaRatio;
  /** Focal point for the crop (CSS object-position). */
  imagePosition?: string;
}

/** Image sections before the numbers. */
export const consultancySections: ConsultancySection[] = [
  {
    tag: "The problem",
    title: "Good programs deserve to be understood",
    text: [
      "Digital transformation is technical, slow and easy to misread. Citizens don't see what they gain. Officials don't adopt what they don't understand. Funders can't find the results. And the lessons learned end up buried in reports nobody opens.",
      "I work on that gap: between what a program does and what people understand, between what a team learns and what the next project uses.",
    ],
    image: img(problemImg, ""),
  },
  {
    id: "services",
    tag: "How I can help · 01",
    title: "Communications & Content Strategy",
    text: [
      "Helping digital transformation programs explain what they do, to the right people, at the right time.",
      "Audience and message mapping, communication plans tied to project milestones, institutional content (articles, blogs, case studies, talking points, presentations, infographics), web content architecture and communication indicators.",
      startWith(offerComms),
    ],
    offer: offerComms,
    image: img(commsImg, ""),
  },
  {
    tag: "How I can help · 02",
    title: "Knowledge Management & Applied Research",
    text: [
      "Turning project results, evaluations and evidence into knowledge people actually use.",
      "Evidence synthesis and good-practice scans, case studies, policy briefs and technical notes, structured lessons-learned repositories, stakeholder maps, and technical material translated for executive audiences. AI-assisted, always human-reviewed.",
      startWith(offerLessons),
    ],
    offer: offerLessons,
    image: img(knowledgeImg, ""),
  },
  {
    tag: "How I can help · 03",
    title: "Responsible AI Adoption",
    text: [
      "Helping teams put AI to work with judgment: practical workflows, clear guidelines, real skills.",
      "Hands-on workshops for communications and knowledge teams, AI-assisted workflows for research, writing and content management, responsible-use guidelines tailored to your organization, and follow-up support.",
      startWith(offerWorkshop),
    ],
    offer: offerWorkshop,
    image: img(aiAdoptionImg, ""),
  },
  {
    tag: "How I work",
    title: "From listening to handing over",
    text: [],
    list: [
      "Listen. I start with your team, your audiences and what already exists. No templates imposed from outside.",
      "Research. Documents, data and evidence, synthesized so decisions rest on something solid.",
      "Build. Plans, content and knowledge products, written for the people who will use them.",
      "Hand over. Clear formats, documentation and training, so your team can keep going without me.",
    ],
    ordered: true,
    image: img(howImg, ""),
    ratio: "4/5",
  },
  {
    tag: "Responsible AI",
    title: "AI with judgment",
    text: ["I use AI every day to research, structure and produce faster. These principles come with it:"],
    list: [
      "Human judgment first. AI drafts and organizes; people decide, check and sign.",
      "Your data stays protected. No confidential information goes into AI tools without your organization's approval.",
      "Sources you can check. Every claim traces back to a document you can open.",
      "Transparency. I tell you where and how AI was used in each deliverable.",
    ],
    image: img(judgementImg, ""),
  },
];

export const consultancyStats: StatItem[] = [
  { value: "20+", label: "years in digital communication, design and technology" },
  { value: "30,000+", label: "items in the largest content architecture I have led" },
  { value: "6", label: "schools where I have trained adult professionals: KSchool, Universidad Europea, Neoland, ThePowerMBA, Ironhack and NorthCamp" },
  { value: "2", label: "working languages: Spanish (native) and English (professional)" },
];

/** Line under the numbers. Text only: never add the IDB logo. */
export const consultancyStatsNote =
  "Currently supporting digital transformation operations at the Inter-American Development Bank (IDB).";

/** Image section after the numbers. */
export const consultancyBackground: ConsultancySection = {
  tag: "Background",
  title: "A communicator who understands the systems",
  text: [
    "I started in digital design and front-end development in 2003, spent eight years explaining AdTech to global brands and agencies, led enterprise web platforms for international clients and taught hundreds of students. Along the way, studies in business administration, philosophy and theology gave me a habit I still rely on: asking what technology is for.",
    "Today I bring all of that to consultancy: clear communication, structured knowledge and research you can trust, with AI used responsibly at every step.",
  ],
  button: { label: "More about me", href: "/about/" },
  image: img(backgroundImg, "Portrait of Fernando Comet"),
  ratio: "4/5",
  imagePosition: "center 30%",
};

/** Questions with a `wheelName` also appear under Consultancy on /wheel/, with that name on the slice. */
export const consultancyFaqs: (FaqItem & { wheelName?: string })[] = [
  {
    _id: "consultancy-role",
    wheelName: "Consultant Role",
    question: "What do you do as a consultant?",
    answer:
      "I help digital transformation programs explain what they do and keep what they learn. I'm currently an external consultant for a multilateral development bank, working on digital content and communications strategy for digital transformation operations in Latin America. That covers communication plans, institutional content, knowledge management and web platforms.",
  },
  {
    _id: "consultancy-combined",
    wheelName: "Combined Skills",
    question: "Why does it help to combine communications, research, AI and web?",
    answer:
      "Because the work is connected. If I understand the report, I can write the article, plan the page it lives on and set up the workflow that keeps it up to date. I also speak the language of each specialist on the team, so less gets lost between them.",
  },
  {
    _id: "consultancy-teamwork",
    wheelName: "PM4R and Teamwork",
    question: "How do you manage projects and work with a team?",
    answer:
      "I use PM4R (Project Management for Results), a methodology created for development projects. We start from the results you need, then agree on the plan, the schedule, who is responsible for what, the risks and who needs to be informed. I work as part of your team, alongside project leads, technical specialists, designers and institutional partners, so everyone knows what comes next.",
  },
  {
    _id: "consultancy-reports",
    wheelName: "Reports to Content",
    question: "Can you turn technical reports into something people will read?",
    answer:
      "Yes, that is a big part of my work. I start from your reports, evaluations and data, find what matters to each audience and write it for them: a brief for executives, a case study for partners, an article for the public or talking points for an event. Every claim traces back to its source.",
  },
  {
    _id: "consultancy-ai",
    wheelName: "AI in My Work",
    question: "How do you use AI in your work?",
    answer:
      "To read faster, not to think for me. AI helps me compare long documents, organize evidence and prepare first drafts. I check the sources, make the decisions and sign the result. I only use your material in AI tools with your permission, and I tell you where AI was used. I can also teach your team to work this way.",
  },
  {
    _id: "consultancy-websites",
    wheelName: "Websites",
    question: "Can you also build or improve our website?",
    answer:
      "Yes. I plan the content structure, set up the content management system and build sites that are fast, accessible and easy for your team to update. I can also review a site you already have and tell you what to fix first.",
    link: { label: "See my web services →", href: "/services/" },
  },
  {
    _id: "consultancy-indicators",
    wheelName: "Measuring Results",
    question: "How do you measure whether communication is working?",
    answer:
      "We agree on a few indicators at the start, linked to your project milestones: who we need to reach, what they should understand and what they should do next. Then I report on them regularly, in plain language, including what isn't working.",
  },
  {
    _id: "consultancy-contracts",
    question: "What kind of contracts do you work with?",
    answer:
      "Individual consultancy contracts, product-based contracts with development banks and international organizations, and expert roles within framework contracts led by consulting firms. For private organizations, fixed-price packages or a monthly retainer.",
  },
  {
    _id: "consultancy-remote",
    question: "Do you work remotely?",
    answer:
      "Yes. I am based in Madrid and work remotely with teams in Europe, the Americas and beyond. I travel for workshops and missions when needed.",
  },
  {
    _id: "consultancy-languages",
    question: "In which languages?",
    answer:
      "Spanish and English, written and spoken. Spanish is my native language and I work professionally in English.",
  },
  {
    _id: "consultancy-confidential",
    question: "How do you handle confidential information?",
    answer:
      "Carefully. I sign and respect confidentiality agreements, and I never use client material or data in public work, portfolios or AI tools without written permission.",
  },
];

export const consultancyCta = {
  title: "Let's talk about your program",
  text: "Tell me what you need to explain, document or improve. I'll reply within two working days with a first idea of how I can help.",
  buttonLabel: "Let's talk on LinkedIn",
  buttonHref: contactHref,
};
