/**
 * "Where is the time going?" problem picker: content and matching.
 *
 * Each problem is written the way a business owner would say it, then mapped
 * to the AI system we would build. `builtBefore` is true only where DHRUVIK
 * has shipped the same kind of system for a real client or employer; the rest
 * show "New to us, same method". Timelines are typical ranges, confirmed after
 * the free audit. No prices here.
 *
 * `nodes` light up in the 3D network (ids from NODE_IDS in src/lib/story.ts).
 * `keywords` feed the terminal's fuzzy `solve "<text>"`.
 */
import type { NodeId } from "@/content/configurator";

export type Pillar = "automate" | "build" | "create";

export type BusinessFunction = "sales" | "support" | "operations" | "finance" | "marketing" | "knowledge";

export const PILLARS: Record<Pillar, { label: string; anchor: string }> = {
  automate: { label: "Automate", anchor: "automate" },
  build: { label: "Build", anchor: "build" },
  create: { label: "Create", anchor: "create" },
};

export const FUNCTIONS: { id: BusinessFunction; label: string }[] = [
  { id: "sales", label: "Sales" },
  { id: "support", label: "Customer support" },
  { id: "operations", label: "Operations" },
  { id: "finance", label: "Finance" },
  { id: "marketing", label: "Marketing & content" },
  { id: "knowledge", label: "Internal knowledge" },
];

export interface Problem {
  slug: string;
  function: BusinessFunction;
  /** In the visitor's words. */
  problem: string;
  /** Short name of the system we would build. */
  name: string;
  /** The AI system, one sentence. */
  solution: string;
  /** 2–3 short items. */
  deliverables: string[];
  /** Typical range, e.g. "2–3 weeks". */
  timeline: string;
  pillar: Pillar;
  /** True only where DHRUVIK has shipped this kind of system before. */
  builtBefore: boolean;
  /** 3D nodes to highlight. */
  nodes: NodeId[];
  /** Words people type for this problem (terminal `solve`). */
  keywords: string[];
  /** Service page slug, /services/<service>. */
  service: string;
}

export const PROBLEMS: Problem[] = [
  // ── Sales ────────────────────────────────────────────────────────────
  {
    slug: "leads-go-cold",
    function: "sales",
    problem: "Leads go cold before anyone replies",
    name: "WhatsApp qualifier agent",
    solution:
      "An AI agent replies to every enquiry on WhatsApp within a minute, asks your qualifying questions and passes the serious ones to your team.",
    deliverables: ["WhatsApp Business API with the AI agent", "CRM with lead score and owner", "Follow-up reminders"],
    timeline: "2–3 weeks",
    pillar: "automate",
    builtBefore: true,
    nodes: ["lead", "whatsapp", "ai-agent", "crm"],
    keywords: [
      "lost leads", "leads", "cold leads", "leads go cold", "slow reply", "late reply", "no reply", "missed leads",
      "enquiries", "enquiry", "response time", "qualify leads", "junk leads", "whatsapp", "instagram dm", "lead",
    ],
    service: "whatsapp-crm-lead-systems",
  },
  {
    slug: "no-follow-up",
    function: "sales",
    problem: "Nobody follows up after the first call",
    name: "CRM with automatic follow-ups",
    solution:
      "Every lead gets an owner and a next step, and the system sends WhatsApp and email follow-ups on schedule until someone replies.",
    deliverables: ["CRM set up for your sales stages", "Follow-up sequences on WhatsApp and email", "Daily list of who to call"],
    timeline: "2–3 weeks",
    pillar: "automate",
    builtBefore: true,
    nodes: ["crm", "whatsapp", "email", "lead"],
    keywords: [
      "follow up", "follow ups", "followup", "no follow up", "forget to follow up", "crm", "pipeline", "sales team",
      "missed calls", "callback",
    ],
    service: "whatsapp-crm-lead-systems",
  },
  {
    slug: "slow-quotes",
    function: "sales",
    problem: "Quotes take days to go out",
    name: "Quote builder",
    solution:
      "The AI reads the enquiry, drafts a quote from your price list and terms, and a person approves it before it goes out on WhatsApp or email.",
    deliverables: ["Quote drafts from your own price list", "Approval step before sending", "Quotes saved against each lead"],
    timeline: "2–3 weeks",
    pillar: "build",
    builtBefore: false,
    nodes: ["crm", "ai-agent", "invoice", "email"],
    keywords: ["quotes", "quote", "quotation", "proposal", "proposals", "estimate", "pricing requests", "slow quotes"],
    service: "internal-tools-dashboards",
  },
  {
    slug: "website-no-enquiries",
    function: "sales",
    problem: "Our website looks dated and brings no enquiries",
    name: "Website wired to WhatsApp and CRM",
    solution:
      "A fast website built around one clear offer, where every form and WhatsApp tap lands in your CRM with its source.",
    deliverables: ["Website on your own domain", "Enquiry forms and WhatsApp button linked to the CRM", "Basic SEO and analytics"],
    timeline: "3–4 weeks",
    pillar: "build",
    builtBefore: true,
    nodes: ["lead", "whatsapp", "crm", "analytics"],
    keywords: ["website", "site", "web site", "landing page", "no enquiries", "seo", "old website", "web design"],
    service: "website-development",
  },

  // ── Customer support ─────────────────────────────────────────────────
  {
    slug: "same-questions",
    function: "support",
    problem: "We answer the same questions all day",
    name: "Chatbot on your own documents",
    solution:
      "A chatbot on your website and WhatsApp answers from your own FAQs, policies and price lists, and hands over to a person when it isn't sure.",
    deliverables: ["Chatbot that answers only from your documents", "Handover to your team with the chat history", "Weekly list of unanswered questions"],
    timeline: "2–4 weeks",
    pillar: "automate",
    builtBefore: false,
    nodes: ["whatsapp", "ai-agent", "crm"],
    keywords: [
      "same questions", "repeat questions", "faq", "faqs", "questions", "chatbot", "chat bot", "bot", "customer questions",
      "support", "timings", "fees questions",
    ],
    service: "ai-agents-chatbots",
  },
  {
    slug: "tickets-pile-up",
    function: "support",
    problem: "Tickets pile up in one inbox and nobody knows who owns them",
    name: "Ticket sorting and routing",
    solution:
      "The AI reads each ticket, sets its category and priority and sends it to the right person, so nothing sits unassigned.",
    deliverables: ["Helpdesk with AI classification", "Routing rules by category and priority", "Dashboard of open and overdue tickets"],
    timeline: "2–3 weeks",
    pillar: "automate",
    builtBefore: true,
    nodes: ["email", "ai-agent", "dashboard"],
    keywords: ["tickets", "ticket", "helpdesk", "help desk", "support inbox", "inbox", "complaints", "it support", "emails"],
    service: "ai-automation",
  },
  {
    slug: "where-is-my-order",
    function: "support",
    problem: "Customers keep asking where their order is",
    name: "Order status on WhatsApp",
    solution:
      "Customers type their order number on WhatsApp and get the live status from your store or order sheet, any time of day.",
    deliverables: ["WhatsApp order-status flow", "Link to your store or order sheet", "Alerts for delayed orders"],
    timeline: "1–2 weeks",
    pillar: "automate",
    builtBefore: false,
    nodes: ["whatsapp", "ai-agent", "sheet"],
    keywords: ["where is my order", "order status", "tracking", "delivery status", "orders", "wismo", "shipping"],
    service: "ai-agents-chatbots",
  },

  // ── Operations ───────────────────────────────────────────────────────
  {
    slug: "bookings-in-chats",
    function: "operations",
    problem: "Bookings live in WhatsApp chats and a notebook",
    name: "Booking app",
    solution:
      "A booking app (installable on any phone) where customers pick a slot, get reminders on WhatsApp, and your staff see one shared calendar.",
    deliverables: ["Booking app for customers and staff", "WhatsApp confirmations and reminders", "One calendar across branches"],
    timeline: "4–6 weeks",
    pillar: "build",
    builtBefore: false,
    nodes: ["booking", "app", "whatsapp", "dashboard"],
    keywords: [
      "bookings", "booking", "appointments", "appointment", "schedule", "calendar", "no shows", "no-shows",
      "reservations", "slots", "app", "mobile app",
    ],
    service: "app-development",
  },
  {
    slug: "retyping-documents",
    function: "operations",
    problem: "Staff retype invoices and forms into Excel",
    name: "Document extraction",
    solution:
      "The AI reads PDFs, scans and photos, fills the fields into your sheet or accounting tool, and flags anything it isn't sure about for a person to check.",
    deliverables: ["Extraction for your document types", "Review screen for flagged fields", "Export to Sheets, Excel or Tally"],
    timeline: "2–3 weeks",
    pillar: "automate",
    builtBefore: false,
    nodes: ["invoice", "ai-agent", "sheet"],
    keywords: [
      "data entry", "retyping", "typing", "invoices", "forms", "pdf", "pdfs", "scans", "documents", "ocr",
      "purchase orders", "bills", "excel", "manual entry",
    ],
    service: "ai-automation",
  },
  {
    slug: "copy-paste-between-tools",
    function: "operations",
    problem: "The same data gets copied between five tools",
    name: "Connected tools with AI steps",
    solution:
      "Automations connect your forms, sheets, CRM and email, with AI steps that sort, summarise or draft, so nobody copies rows by hand.",
    deliverables: ["Automations between your existing tools", "AI steps where judgement is needed", "Error alerts and a run log"],
    timeline: "1–3 weeks",
    pillar: "automate",
    builtBefore: true,
    nodes: ["sheet", "crm", "email", "ai-agent"],
    keywords: [
      "manual work", "too much manual work", "manual", "copy paste", "copying", "repetitive", "repeat work",
      "automation", "automate", "n8n", "zapier", "integrations", "tools", "scattered data",
    ],
    service: "ai-automation",
  },
  {
    slug: "requests-get-lost",
    function: "operations",
    problem: "Work requests get lost between teams",
    name: "Workflow tool",
    solution:
      "One tool where every request has a stage, an owner and a deadline, with approvals and a history of who changed what.",
    deliverables: ["Request and approval workflow", "Owner and deadline on every item", "Status board for managers"],
    timeline: "4–6 weeks",
    pillar: "build",
    builtBefore: true,
    nodes: ["app", "dashboard", "email"],
    keywords: [
      "approvals", "approval", "requests", "workflow", "handoffs", "who owns", "tasks", "internal tool", "tracker",
      "creative workflow", "briefs",
    ],
    service: "internal-tools-dashboards",
  },

  // ── Finance ──────────────────────────────────────────────────────────
  {
    slug: "manual-reconciliation",
    function: "finance",
    problem: "Month-end reconciliation takes days of ticking rows",
    name: "Matching engine with approvals",
    solution:
      "The system matches bank, payment and revenue records automatically, and a maker and a checker approve the exceptions, with an audit log.",
    deliverables: ["Automatic matching rules for your data", "Maker/checker approval for exceptions", "Audit log and month-end report"],
    timeline: "3–5 weeks",
    pillar: "build",
    builtBefore: true,
    nodes: ["invoice", "sheet", "dashboard"],
    keywords: [
      "reconciliation", "reconcile", "bank reconciliation", "month end", "matching", "ticking", "accounts",
      "finance", "audit", "payments",
    ],
    service: "internal-tools-dashboards",
  },
  {
    slug: "invoices-by-hand",
    function: "finance",
    problem: "Invoices and payment reminders are made by hand",
    name: "Auto invoices and reminders",
    solution:
      "Invoices are created from the order or job, sent as a PDF on WhatsApp, and polite reminders go out until it's paid.",
    deliverables: ["Invoice templates with GST fields", "WhatsApp and email delivery", "Payment reminders and an overdue list"],
    timeline: "2–3 weeks",
    pillar: "automate",
    builtBefore: false,
    nodes: ["invoice", "whatsapp", "crm"],
    keywords: [
      "manual invoices", "invoicing", "billing", "bills", "payment reminders", "reminders", "overdue", "collections",
      "gst", "receipts", "late payments",
    ],
    service: "ai-automation",
  },
  {
    slug: "monday-reports",
    function: "finance",
    problem: "Someone builds the same report by hand every Monday",
    name: "Live dashboard",
    solution:
      "A dashboard that pulls the numbers from your systems every day, with a short written summary of what changed.",
    deliverables: ["Dashboard on your live data", "Weekly summary on email or WhatsApp", "Drill-down by team, product or branch"],
    timeline: "2–4 weeks",
    pillar: "build",
    builtBefore: true,
    nodes: ["dashboard", "analytics", "sheet"],
    keywords: [
      "reports", "report", "reporting", "dashboard", "dashboards", "mis", "numbers", "kpi", "analytics", "weekly report",
      "no reports", "visibility", "subscriptions", "retention",
    ],
    service: "internal-tools-dashboards",
  },

  // ── Marketing & content ──────────────────────────────────────────────
  {
    slug: "not-enough-ads",
    function: "marketing",
    problem: "We never have enough ad and video content",
    name: "AI ad pack",
    solution:
      "A set of short video ads and statics made with AI from your brand and product, labelled as AI-made, with a person approving every frame.",
    deliverables: ["4–6 short ads in reel and feed sizes", "Captions and hooks for each ad", "Rights and AI-label note"],
    timeline: "About 1 week",
    pillar: "create",
    builtBefore: false,
    nodes: ["content", "lead"],
    keywords: [
      "ads", "ad", "ad creatives", "creatives", "videos", "video", "reels", "content", "not enough content",
      "social media", "ai video", "ugc", "avatar",
    ],
    service: "ai-video-production",
  },
  {
    slug: "product-photos",
    function: "marketing",
    problem: "Product photos cost too much and take weeks",
    name: "AI product shoot",
    solution:
      "We turn simple phone photos of your product into studio and lifestyle shots, and every image has to match the real product.",
    deliverables: ["Studio and lifestyle shots per product", "Sizes for store, ads and catalogue", "Before/after check against the real product"],
    timeline: "About 1 week",
    pillar: "create",
    builtBefore: false,
    nodes: ["content"],
    keywords: [
      "product photos", "photos", "photoshoot", "photo shoot", "product shoot", "catalogue", "images", "ecommerce",
      "product images", "visuals",
    ],
    service: "ai-avatars-product-visuals",
  },
  {
    slug: "campaign-uploads",
    function: "marketing",
    problem: "Our campaign needs a site where people can take part",
    name: "Campaign site with moderated uploads",
    solution:
      "A campaign site where people sign up and upload photos, your team approves each one, and certificates or thank-you emails go out on their own.",
    deliverables: ["Campaign site with sign-up and uploads", "Moderation screen for your team", "Automatic emails and certificates"],
    timeline: "3–4 weeks",
    pillar: "build",
    builtBefore: true,
    nodes: ["app", "email", "content"],
    keywords: ["campaign", "campaign site", "microsite", "uploads", "contest", "ugc campaign", "certificates", "event site", "registrations"],
    service: "website-development",
  },
  {
    slug: "ad-qc-by-ear",
    function: "marketing",
    problem: "Every audio ad gets checked by ear before it airs",
    name: "Automated ad QC",
    solution:
      "Each ad file runs through automatic technical checks before it airs, and speech-to-text confirms the brand name is said.",
    deliverables: ["15+ automatic audio checks", "Brand-mention check with speech-to-text", "Pass/fail report per file"],
    timeline: "2–3 weeks",
    pillar: "create",
    builtBefore: true,
    nodes: ["content", "ai-agent", "dashboard"],
    keywords: ["audio", "audio ads", "radio ads", "qc", "quality check", "loudness", "podcast", "voiceover", "jingles"],
    service: "ai-video-production",
  },

  // ── Internal knowledge ───────────────────────────────────────────────
  {
    slug: "sops-scattered",
    function: "knowledge",
    problem: "SOPs and policies are scattered across drives and chats",
    name: "RAG knowledge assistant",
    solution:
      "Staff ask in plain words and get an answer from your own SOPs and policies, with a link to the exact page it came from.",
    deliverables: ["Assistant over your documents, with sources", "Access by team or role", "List of questions it couldn't answer"],
    timeline: "2–4 weeks",
    pillar: "build",
    builtBefore: false,
    nodes: ["ai-agent", "app"],
    keywords: [
      "sops", "sop", "policies", "policy", "documents", "docs", "knowledge base", "wiki", "manuals", "rag",
      "internal knowledge", "onboarding", "new hires", "training", "retrieval", "ask documents",
    ],
    service: "rag-knowledge-systems",
  },
  {
    slug: "cant-find-files",
    function: "knowledge",
    problem: "Nobody can find the right file in our library",
    name: "AI search for your files and media",
    solution:
      "Your files, audio and media get tagged by AI and become searchable by meaning, so people find a track or a document by describing it.",
    deliverables: ["AI tagging of your library", "Search by meaning as well as file name", "Simple app your team can use"],
    timeline: "3–5 weeks",
    pillar: "build",
    builtBefore: true,
    nodes: ["content", "ai-agent", "app"],
    keywords: [
      "search", "find files", "library", "media library", "music library", "assets", "drive", "files", "archive",
      "digital assets", "tagging", "semantic search", "rag",
    ],
    service: "rag-knowledge-systems",
  },
  {
    slug: "meeting-decisions-lost",
    function: "knowledge",
    problem: "Decisions from meetings get lost",
    name: "Meeting notes to tasks",
    solution:
      "With everyone's consent, calls are summarised into decisions and action items that land in your task tracker with an owner.",
    deliverables: ["Summaries of recorded calls", "Action items sent to your tracker", "Searchable archive of decisions"],
    timeline: "1–2 weeks",
    pillar: "automate",
    builtBefore: false,
    nodes: ["ai-agent", "email", "crm"],
    keywords: ["meetings", "meeting notes", "minutes", "action items", "decisions", "calls", "transcripts", "follow through"],
    service: "ai-automation",
  },
];

export const PROBLEM_BY_SLUG: Record<string, Problem> = Object.fromEntries(PROBLEMS.map((p) => [p.slug, p]));

export function problemsFor(fn: BusinessFunction): Problem[] {
  return PROBLEMS.filter((p) => p.function === fn);
}

export function isProblemSlug(v: unknown): v is string {
  return typeof v === "string" && v in PROBLEM_BY_SLUG;
}

/** All nodes used by a function's problems (for the 3D highlight on tab change). */
export function nodesFor(fn: BusinessFunction): NodeId[] {
  return Array.from(new Set(problemsFor(fn).flatMap((p) => p.nodes)));
}

// ── Fuzzy matching for the terminal ─────────────────────────────────────

const STOP = new Set([
  "the", "a", "an", "and", "or", "to", "of", "in", "on", "for", "our", "my", "we", "is", "are", "too", "much",
  "many", "very", "get", "gets", "it", "its", "with", "by", "be", "all", "day", "from", "that", "this", "no", "not",
]);

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tokens = (s: string) => normalise(s).split(" ").filter((t) => t.length > 1 && !STOP.has(t));

/** Crude stem so "invoices" matches "invoice" and "leads" matches "lead". */
const stem = (t: string) => t.replace(/(ies|es|s)$/, (m) => (m === "ies" ? "y" : "")).replace(/ing$/, "");

function bigrams(s: string): string[] {
  const out: string[] = [];
  const t = s.replace(/\s/g, "");
  for (let i = 0; i < t.length - 1; i++) out.push(t.slice(i, i + 2));
  return out;
}

function dice(a: string, b: string): number {
  const A = bigrams(a);
  const B = bigrams(b);
  if (!A.length || !B.length) return 0;
  const counts = new Map<string, number>();
  for (const g of A) counts.set(g, (counts.get(g) ?? 0) + 1);
  let hits = 0;
  for (const g of B) {
    const c = counts.get(g) ?? 0;
    if (c > 0) {
      hits++;
      counts.set(g, c - 1);
    }
  }
  return (2 * hits) / (A.length + B.length);
}

/** Best-matching problem for free text, or null if nothing is close. */
export function matchProblem(input: string): Problem | null {
  const q = normalise(input);
  if (!q) return null;
  const qTokens = tokens(q).map(stem);
  let best: { p: Problem; score: number } | null = null;

  for (const p of PROBLEMS) {
    let score = 0;
    for (const kw of p.keywords) {
      const k = normalise(kw);
      let s = dice(q, k);
      if (q === k) s = 2;
      else if ((q.length >= 4 && k.includes(q)) || (k.length >= 4 && q.includes(k))) s = Math.max(s, 0.9 + k.length / 200);
      score = Math.max(score, s);
    }
    // Word overlap with the problem, its name and its keywords.
    if (qTokens.length) {
      const bag = new Set(tokens([p.problem, p.name, ...p.keywords].join(" ")).map(stem));
      const hits = qTokens.filter((t) => bag.has(t)).length;
      score = Math.max(score, (hits / qTokens.length) * 0.85);
    }
    if (!best || score > best.score) best = { p, score };
  }
  return best && best.score >= 0.5 ? best.p : null;
}
