/**
 * Case studies. All anonymised: built by DHRUVIK's founder in 2026 for a
 * large Indian media company. Never add the company name, brand names,
 * server addresses or internal data here.
 * Outcomes are qualitative unless a real number is known.
 */

import type { PillarId } from "./services";

// TODO(Jay): add DHRUVIK client case studies (with the client's permission).

export type CaseStudy = {
  slug: string;
  title: string;
  /** One line for cards. */
  summary: string;
  /** Who it was for, anonymised. */
  client: string;
  sector: string;
  /** Which pillar the work belongs to (Automate / Build / Create). */
  pillar: PillarId;
  /** Business functions it served, shown as small tags. */
  functions: string[];
  year: string;
  role: string;
  status: string;
  /** Optional single real number to highlight. */
  metric?: { value: string; label: string };
  problem: string[];
  built: string[];
  result: string[];
  stack: string[];
  ops?: string;
  /** Service slugs this case relates to. */
  services: string[];
};

// NOTE: the "problem" paragraphs describe the situation in general terms.
// TODO(Jay): read each one and correct anything that doesn't match what happened.
export const work: CaseStudy[] = [
  {
    slug: "finance-reconciliation",
    title: "Revenue and bank reconciliation hub",
    summary:
      "Matching revenue against bank statements, with maker/checker approvals and a full audit log for a finance team.",
    client: "Finance team, large Indian media company",
    sector: "Media",
    pillar: "build",
    functions: ["Finance"],
    year: "2026",
    role: "Design, build and deployment",
    status: "Live, used by the finance team",
    problem: [
      "Revenue and bank reconciliations were worked through in spreadsheets. Approvals happened over email, and there was no single place to see who had changed what, or when.",
      "The data was sensitive, so it could not go to an outside cloud service.",
    ],
    built: [
      "Imports for revenue reports and bank statements, with automatic matching and a queue of entries that need a person to look at them",
      "Maker/checker approvals: one person prepares, a second person approves",
      "A full audit log of every change, with the user and the time",
      "Deployed on the company's own servers in Docker behind nginx, with nightly backups and a runbook",
    ],
    result: [
      "The team reviews exceptions instead of checking every row",
      "Every approval and edit can be traced to a person",
      "The data never leaves the company's own servers",
    ],
    stack: ["FastAPI", "Polars", "React", "Postgres", "Docker", "nginx"],
    ops: "Runs on-prem with Docker, nginx, nightly backups kept for 14 days and a written runbook.",
    services: ["internal-tools-dashboards"],
  },
  {
    slug: "music-library-search",
    title: "AI search for a background-music library",
    summary:
      "News editors find the right track by describing the mood, using AI-tagged metadata and vector search.",
    client: "News channels, large Indian media company",
    sector: "Media",
    pillar: "build",
    functions: ["Marketing & content", "Internal knowledge"],
    year: "2026",
    role: "Lead developer",
    status: "Live",
    problem: [
      "Editors needed background music for news packages, fast. The library was large, and finding a track meant knowing its file name or scrolling folders.",
    ],
    // TODO(Jay): confirm which metadata fields the AI tagging writes.
    built: [
      "AI tagging that writes metadata for each track: mood, tempo, instruments and where it fits",
      "Vector search, so an editor can type something like \"tense, slow build, no vocals\" and get matching tracks",
      "A web app for browsing, previewing and downloading tracks",
    ],
    result: [
      "Editors search by describing what they need instead of remembering file names",
      "New tracks become searchable as soon as they are tagged",
    ],
    stack: ["Next.js", "Postgres", "pgvector", "LLM tagging"],
    services: ["rag-knowledge-systems", "ai-agents-chatbots"],
  },
  {
    slug: "subscription-analytics",
    title: "Subscription analytics with AI-written insights",
    summary:
      "Cohorts, trial funnel, retention and lifetime value in one dashboard, with plain-language insights written by AI.",
    client: "Product team, streaming service of a large Indian media company",
    sector: "Media / streaming",
    pillar: "build",
    functions: ["Product & growth", "Finance"],
    year: "2026",
    role: "Design and build",
    status: "Live",
    problem: [
      "Subscription numbers sat in several reports. Questions like \"how many trial users convert, and how long do they stay?\" took a manual pull every time.",
    ],
    built: [
      "Cohort tables and retention curves",
      "A trial-to-paid funnel",
      "Lifetime value estimates by cohort",
      "AI-written summaries that point out what changed and where to look",
    ],
    result: [
      "The team answers retention and conversion questions from one dashboard",
      "Each view comes with a short written summary for people who don't read charts",
    ],
    // TODO(Jay): confirm the stack for this project.
    stack: ["SQL", "Python", "Gemini API", "Dashboard UI"],
    services: ["internal-tools-dashboards", "ai-automation"],
  },
  {
    slug: "audio-ad-qc",
    title: "Automated QC for audio ads",
    summary:
      "15+ automated checks on every audio ad, plus a speech-to-text check that the brand name is actually said, before it goes on air.",
    client: "Ad operations, large Indian media company",
    sector: "Media / advertising",
    pillar: "automate",
    functions: ["Marketing & content", "Operations"],
    year: "2026",
    role: "Design and build",
    status: "Built and handed over",
    metric: { value: "15+", label: "automated checks per ad" },
    problem: [
      "Every audio ad was checked by ear before it went on air. Mistakes such as wrong loudness, clipping, silence or a missing brand name were caught late or not at all.",
    ],
    // TODO(Jay): confirm the list of example checks.
    built: [
      "A pipeline that runs 15+ technical checks on each file, including loudness, clipping, silence, duration and format",
      "Speech-to-text that confirms the brand name is spoken in the ad",
      "A pass/fail report a person can read in seconds",
    ],
    result: [
      "People listen to the ads that fail, instead of every ad",
      "Brand-name mistakes are caught before broadcast",
    ],
    // TODO(Jay): confirm the stack for this project.
    stack: ["Python", "Audio analysis", "Speech-to-text"],
    services: ["ai-automation", "ai-video-production"],
  },
  {
    slug: "campaign-site",
    title: "Campaign website with moderated photo uploads",
    summary:
      "A public campaign site where people upload photos, a team approves them, and certificates are emailed automatically.",
    client: "Public campaign, large Indian media company",
    sector: "Media / public campaign",
    pillar: "build",
    functions: ["Marketing & content"],
    year: "2026",
    role: "Design and build",
    status: "Live during the campaign",
    metric: { value: "~96%", label: "lighter image thumbnails" },
    problem: [
      "A public campaign asked people to upload photos. Every upload had to be checked before it appeared on the site, and every participant expected a certificate.",
    ],
    built: [
      "Public upload flow that works on phones",
      "A moderation queue for the campaign team",
      "Certificates generated and emailed automatically after approval",
      "Image processing that makes thumbnails about 96% lighter, so the gallery loads quickly on mobile data",
    ],
    result: [
      "Nothing appears on the site without a person approving it",
      "No one on the team sends certificates by hand",
      "The gallery stays fast on mobile networks",
    ],
    stack: ["Next.js", "Supabase", "Email automation"],
    services: ["website-development", "ai-automation"],
  },
  {
    slug: "creative-workflow",
    title: "Creative workflow system for ad production",
    summary:
      "One place for briefs, scripts, approvals and delivery, used daily by an ad production team.",
    client: "Ad production team, large Indian media company",
    sector: "Media / advertising",
    pillar: "build",
    functions: ["Marketing & content", "Operations"],
    year: "2026",
    role: "Design and build",
    status: "Live, used daily",
    problem: [
      "Briefs, scripts and approvals for ads moved through email and chat. It was hard to see what stage each job was at, or who was holding it up.",
    ],
    built: [
      "A job tracker from brief to delivery, with clear stages",
      "Approvals recorded against each job",
      "A view of what is due today and who owns it",
    ],
    result: [
      "The team works from one shared view every day",
      "Status updates no longer need a message thread",
    ],
    // TODO(Jay): confirm the stack and the exact stages for this project.
    stack: ["Next.js", "Postgres", "Docker"],
    services: ["internal-tools-dashboards"],
  },
];

export function getCase(slug: string) {
  return work.find((c) => c.slug === slug);
}
