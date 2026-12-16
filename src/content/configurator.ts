/**
 * "Build your system" configurator: content, rules and the estimate formula.
 *
 * Everything here runs in the browser. Nothing is stored or sent anywhere.
 *
 * ── How the estimate works (keep it honest) ─────────────────────────────
 *
 * Each pain a visitor picks has:
 *   - minutesSaved: staff minutes saved each time the task happens, once the
 *     system is in place (typing a lead into a sheet, calling to confirm an
 *     appointment, making a bill by hand).
 *   - basis: how often the task happens.
 *       { per: "lead",  share }  → leadsPerWeek × share times a week
 *                                  (share 0.25 = one lead in four)
 *       { per: "staff", times }  → adminTeam × times a week
 *
 * hours/month = Σ (timesPerWeek × minutesSaved / 60) × 4.33 weeks × REALISATION
 *
 * Then two conservative limits:
 *   1. REALISATION = 0.6. Not every task gets automated on day one, and people
 *      still check and approve what the system drafts.
 *   2. CAP_SHARE = 0.4. Saved hours never exceed 40% of the admin team's
 *      total hours (adminTeam × 40 h/week × 4.33).
 *
 * value/month = hours/month × admin cost per hour (default ₹250, editable).
 * USD display uses a flat ₹85 = $1.
 *
 * What is NOT counted: sales recovered from leads that used to get lost,
 * fewer no-shows, faster payments. Those are often bigger than the time
 * saved, but they vary too much to estimate from a slider. The free audit is
 * where real numbers get confirmed.
 */

export type NodeId =
  | "lead"
  | "whatsapp"
  | "crm"
  | "invoice"
  | "dashboard"
  | "booking"
  | "sheet"
  | "email"
  | "ai-agent"
  | "analytics"
  | "app"
  | "content";

/** Order the nodes are listed in, and their display labels. */
export const NODES: { id: NodeId; label: string }[] = [
  { id: "lead", label: "Lead capture" },
  { id: "whatsapp", label: "WhatsApp Business" },
  { id: "ai-agent", label: "AI assistant" },
  { id: "crm", label: "CRM" },
  { id: "booking", label: "Booking + reminders" },
  { id: "invoice", label: "Invoices + receipts" },
  { id: "sheet", label: "Google Sheets sync" },
  { id: "email", label: "Email" },
  { id: "dashboard", label: "Dashboard" },
  { id: "analytics", label: "Analytics" },
  { id: "app", label: "Custom app" },
  { id: "content", label: "AI content" },
];

export const NODE_LABEL: Record<NodeId, string> = Object.fromEntries(
  NODES.map((n) => [n.id, n.label]),
) as Record<NodeId, string>;

/** Generic problem types. The terminal's `solve "<pain>"` maps to these. */
export type PainCategory =
  | "lost-leads"
  | "slow-follow-ups"
  | "missed-calls"
  | "manual-invoices"
  | "no-reports"
  | "scattered-data"
  | "no-shows"
  | "repeat-questions"
  | "unqualified-leads";

export const PAIN_CATEGORIES: {
  id: PainCategory;
  label: string;
  /** Words people type for this problem. Used for fuzzy matching. */
  aliases: string[];
  /** Short chain shown in the terminal after a match. */
  chain: string;
}[] = [
  {
    id: "lost-leads",
    label: "lost leads",
    aliases: ["lost leads", "leads lost", "losing leads", "leads get lost", "missed leads", "leads", "enquiries lost", "no leads", "dm", "instagram leads"],
    chain: "WhatsApp capture → CRM → auto follow-up",
  },
  {
    id: "slow-follow-ups",
    label: "slow follow-ups",
    aliases: ["slow follow ups", "follow up", "followup", "follow-ups", "no follow up", "late reply", "slow reply", "late response", "forget to follow up"],
    chain: "CRM tasks → WhatsApp nudges → owner alerts",
  },
  {
    id: "missed-calls",
    label: "missed calls",
    aliases: ["missed calls", "missed call", "calls", "no call back", "callback", "phone not picked"],
    chain: "missed call → instant WhatsApp → CRM",
  },
  {
    id: "manual-invoices",
    label: "manual invoices",
    aliases: ["manual invoices", "invoices", "invoice", "billing", "bills", "receipts", "gst", "excel invoices", "quotes", "quotation"],
    chain: "auto invoice → WhatsApp PDF → payment reminder",
  },
  {
    id: "no-reports",
    label: "no reports",
    aliases: ["no reports", "reports", "reporting", "dashboard", "numbers", "analytics", "mis", "no data", "visibility"],
    chain: "live dashboard → weekly summary",
  },
  {
    id: "scattered-data",
    label: "scattered data",
    aliases: ["scattered data", "data", "excel", "sheets", "spreadsheets", "registers", "messy data", "everything in excel", "data everywhere"],
    chain: "one CRM → synced sheets → dashboard",
  },
  {
    id: "no-shows",
    label: "no-shows",
    aliases: ["no shows", "no-shows", "missed appointments", "appointments", "people dont show up", "cancellations", "site visit no show"],
    chain: "booking link → reminders → one-tap reschedule",
  },
  {
    id: "repeat-questions",
    label: "repeat questions",
    aliases: ["repeat questions", "same questions", "faq", "questions", "where is my order", "fees questions", "timings"],
    chain: "AI replies from your approved answers → human handover",
  },
  {
    id: "unqualified-leads",
    label: "junk leads",
    aliases: ["junk leads", "bad leads", "time pass", "timepass", "unqualified leads", "lead quality", "qualify leads", "serious buyers"],
    chain: "AI qualifying questions → lead score → CRM",
  },
];

export type PainBasis = { per: "lead"; share: number } | { per: "staff"; times: number };

export interface Pain {
  /** Short id, stable: it is stored in shared links. Unique within an industry. */
  id: string;
  label: string;
  category: PainCategory;
  nodes: NodeId[];
  /** Lines shown in the blueprint. */
  workflow: string[];
  minutesSaved: number;
  basis: PainBasis;
}

export type IndustryId = "clinic" | "real-estate" | "coaching" | "retail" | "events" | "other";

export interface Industry {
  id: IndustryId;
  /** Short code for shared links. Never change once published. */
  code: string;
  label: string;
  pains: Pain[];
}

const lead = (share: number): PainBasis => ({ per: "lead", share });
const staff = (times: number): PainBasis => ({ per: "staff", times });

export const INDUSTRIES: Industry[] = [
  {
    id: "clinic",
    code: "cl",
    label: "Clinic",
    pains: [
      {
        id: "wl",
        label: "Patients message on WhatsApp and wait hours for a reply",
        category: "lost-leads",
        nodes: ["whatsapp", "ai-agent", "lead", "crm"],
        workflow: [
          "WhatsApp inbox sorted by AI: new patient, follow-up, report request",
          "New patients saved to the CRM with phone and concern",
        ],
        minutesSaved: 4,
        basis: lead(1),
      },
      {
        id: "ns",
        label: "Patients miss appointments",
        category: "no-shows",
        nodes: ["booking", "whatsapp"],
        workflow: ["Reminders 24 h and 2 h before each appointment, with one-tap reschedule"],
        minutesSaved: 3,
        basis: lead(0.6),
      },
      {
        id: "bk",
        label: "Appointments fixed on calls and written in a register",
        category: "scattered-data",
        nodes: ["booking", "sheet", "crm"],
        workflow: ["Online booking link synced with each doctor's calendar"],
        minutesSaved: 3,
        basis: lead(0.8),
      },
      {
        id: "mc",
        label: "Missed calls during OPD hours never get a call back",
        category: "missed-calls",
        nodes: ["whatsapp", "lead", "crm"],
        workflow: ["Missed call → WhatsApp with a booking link within a minute → logged in CRM"],
        minutesSaved: 4,
        basis: lead(0.25),
      },
      {
        id: "bi",
        label: "Bills and receipts made by hand",
        category: "manual-invoices",
        nodes: ["invoice", "sheet"],
        workflow: ["GST bill made from the visit record and sent on WhatsApp as a PDF"],
        minutesSaved: 3,
        basis: staff(20),
      },
      {
        id: "rq",
        label: "Same questions all day: fees, timings, location",
        category: "repeat-questions",
        nodes: ["ai-agent", "whatsapp"],
        workflow: ["AI answers timing, fee and location questions from answers you approve"],
        minutesSaved: 2,
        basis: lead(1.5),
      },
      {
        id: "fu",
        label: "Follow-up visits are never reminded",
        category: "slow-follow-ups",
        nodes: ["crm", "whatsapp"],
        workflow: ["Follow-up reminder sent on the date the doctor sets"],
        minutesSaved: 4,
        basis: lead(0.3),
      },
      {
        id: "rp",
        label: "No idea how many enquiries turn into visits",
        category: "no-reports",
        nodes: ["dashboard", "analytics"],
        workflow: ["Weekly dashboard: enquiries, bookings, no-shows, collections"],
        minutesSaved: 60,
        basis: staff(1),
      },
    ],
  },
  {
    id: "real-estate",
    code: "re",
    label: "Real estate",
    pains: [
      {
        id: "ll",
        label: "Portal and Instagram leads come in and get lost",
        category: "lost-leads",
        nodes: ["lead", "crm", "whatsapp"],
        workflow: ["Leads from property portals and Meta ads pulled into one CRM"],
        minutesSaved: 5,
        basis: lead(1),
      },
      {
        id: "sf",
        label: "Brokers call back a day late",
        category: "slow-follow-ups",
        nodes: ["whatsapp", "ai-agent", "crm"],
        workflow: ["First WhatsApp reply in under a minute, with the project brochure"],
        minutesSaved: 4,
        basis: lead(1),
      },
      {
        id: "qb",
        label: "Can't tell serious buyers from time-pass enquiries",
        category: "unqualified-leads",
        nodes: ["ai-agent", "crm", "lead"],
        workflow: ["AI asks budget, location, BHK and timeline, then scores the lead"],
        minutesSaved: 3,
        basis: lead(1),
      },
      {
        id: "sv",
        label: "Site visits fixed on calls, then people don't turn up",
        category: "no-shows",
        nodes: ["booking", "whatsapp"],
        workflow: ["Site-visit slots with WhatsApp reminders and a location pin"],
        minutesSaved: 5,
        basis: lead(0.3),
      },
      {
        id: "mc",
        label: "Missed calls from ads never get returned",
        category: "missed-calls",
        nodes: ["whatsapp", "lead", "crm"],
        workflow: ["Missed call → WhatsApp with project details → assigned to a broker"],
        minutesSaved: 4,
        basis: lead(0.2),
      },
      {
        id: "ex",
        label: "Inventory and leads live in five different Excel sheets",
        category: "scattered-data",
        nodes: ["sheet", "crm", "dashboard"],
        workflow: ["One CRM for inventory, leads and broker assignment"],
        minutesSaved: 6,
        basis: staff(5),
      },
      {
        id: "dm",
        label: "Demand letters and receipts typed by hand",
        category: "manual-invoices",
        nodes: ["invoice", "email"],
        workflow: ["Payment demand letters and receipts generated from booking data"],
        minutesSaved: 8,
        basis: staff(6),
      },
      {
        id: "rp",
        label: "No report of which campaign brings buyers",
        category: "no-reports",
        nodes: ["analytics", "dashboard"],
        workflow: ["Dashboard by source: leads, site visits and bookings per campaign"],
        minutesSaved: 60,
        basis: staff(1),
      },
    ],
  },
  {
    id: "coaching",
    code: "co",
    label: "Coaching institute",
    pains: [
      {
        id: "ll",
        label: "Enquiries from ads and WhatsApp get lost",
        category: "lost-leads",
        nodes: ["lead", "crm", "whatsapp"],
        workflow: ["Every enquiry from ads, website and WhatsApp lands in one CRM"],
        minutesSaved: 4,
        basis: lead(1),
      },
      {
        id: "fq",
        label: "Parents ask the same fee and batch questions every day",
        category: "repeat-questions",
        nodes: ["ai-agent", "whatsapp"],
        workflow: ["AI answers fee, batch timing and syllabus questions from your approved list"],
        minutesSaved: 2,
        basis: lead(1.5),
      },
      {
        id: "dc",
        label: "Students book a demo class and don't turn up",
        category: "no-shows",
        nodes: ["booking", "whatsapp"],
        workflow: ["Demo-class booking with reminders to student and parent"],
        minutesSaved: 4,
        basis: lead(0.4),
      },
      {
        id: "fu",
        label: "Counsellors forget to follow up",
        category: "slow-follow-ups",
        nodes: ["crm", "whatsapp", "email"],
        workflow: ["Follow-up tasks in the CRM, with WhatsApp nudges on day 1, 3 and 7"],
        minutesSaved: 4,
        basis: lead(0.8),
      },
      {
        id: "fe",
        label: "Fee reminders and receipts done by hand",
        category: "manual-invoices",
        nodes: ["invoice", "whatsapp", "sheet"],
        workflow: ["Instalment reminders on WhatsApp, receipt sent the moment a fee is paid"],
        minutesSaved: 3,
        basis: staff(15),
      },
      {
        id: "at",
        label: "Attendance and test marks spread across registers and sheets",
        category: "scattered-data",
        nodes: ["sheet", "dashboard"],
        workflow: ["Attendance and marks in one place, weekly progress message to parents"],
        minutesSaved: 10,
        basis: staff(5),
      },
      {
        id: "mc",
        label: "Missed calls from parents never get a call back",
        category: "missed-calls",
        nodes: ["whatsapp", "lead", "crm"],
        workflow: ["Missed call → WhatsApp with fee sheet and demo link → logged in CRM"],
        minutesSaved: 4,
        basis: lead(0.2),
      },
      {
        id: "rp",
        label: "No idea which batch or ad brings admissions",
        category: "no-reports",
        nodes: ["analytics", "dashboard"],
        workflow: ["Admissions dashboard by source, batch and counsellor"],
        minutesSaved: 60,
        basis: staff(1),
      },
    ],
  },
  {
    id: "retail",
    code: "rt",
    label: "Retail / D2C",
    pains: [
      {
        id: "dm",
        label: "Instagram DMs and WhatsApp orders get missed",
        category: "lost-leads",
        nodes: ["whatsapp", "ai-agent", "lead", "crm"],
        workflow: ["Instagram and WhatsApp messages in one inbox, orders tagged by AI"],
        minutesSaved: 4,
        basis: lead(1),
      },
      {
        id: "oq",
        label: "Customers keep asking “where is my order?”",
        category: "repeat-questions",
        nodes: ["ai-agent", "whatsapp", "sheet"],
        workflow: ["Order-status replies pulled from your store or order sheet"],
        minutesSaved: 3,
        basis: lead(1.2),
      },
      {
        id: "bk",
        label: "Bulk and B2B enquiries go cold",
        category: "slow-follow-ups",
        nodes: ["crm", "email", "whatsapp"],
        workflow: ["Bulk enquiries flagged to the owner, quote sent the same day"],
        minutesSaved: 10,
        basis: lead(0.1),
      },
      {
        id: "cd",
        label: "COD orders and abandoned carts never get a follow-up",
        category: "missed-calls",
        nodes: ["whatsapp", "crm"],
        workflow: ["COD confirmation and cart reminders sent on WhatsApp"],
        minutesSaved: 3,
        basis: lead(0.5),
      },
      {
        id: "in",
        label: "GST invoices typed by hand",
        category: "manual-invoices",
        nodes: ["invoice", "email"],
        workflow: ["GST invoice generated with each order and emailed to the buyer"],
        minutesSaved: 3,
        basis: staff(20),
      },
      {
        id: "st",
        label: "Stock in Excel never matches the website",
        category: "scattered-data",
        nodes: ["sheet", "dashboard"],
        workflow: ["Stock sheet synced with the store every hour, low-stock alerts"],
        minutesSaved: 10,
        basis: staff(5),
      },
      {
        id: "rp",
        label: "Sales numbers only at month end",
        category: "no-reports",
        nodes: ["dashboard", "analytics"],
        workflow: ["Daily sales dashboard by product, channel and city"],
        minutesSaved: 90,
        basis: staff(1),
      },
    ],
  },
  {
    id: "events",
    code: "ev",
    label: "Events",
    pains: [
      {
        id: "ll",
        label: "Client and sponsor enquiries spread across email and WhatsApp",
        category: "lost-leads",
        nodes: ["lead", "crm", "email", "whatsapp"],
        workflow: ["Enquiries from email, WhatsApp and the website in one pipeline"],
        minutesSaved: 5,
        basis: lead(1),
      },
      {
        id: "qt",
        label: "Quotes and invoices built from scratch every time",
        category: "manual-invoices",
        nodes: ["invoice", "sheet", "email"],
        workflow: ["Quote and invoice drafted from your rate card, sent for approval"],
        minutesSaved: 20,
        basis: staff(4),
      },
      {
        id: "fu",
        label: "Clients who asked for a quote never hear back",
        category: "slow-follow-ups",
        nodes: ["crm", "whatsapp", "email"],
        workflow: ["Quote follow-ups scheduled in the CRM until the client replies"],
        minutesSaved: 5,
        basis: lead(0.5),
      },
      {
        id: "rg",
        label: "Guest registrations and passes made by hand",
        category: "scattered-data",
        nodes: ["booking", "sheet", "email"],
        workflow: ["Registration form → QR pass on email and WhatsApp"],
        minutesSaved: 2,
        basis: staff(30),
      },
      {
        id: "rq",
        label: "Attendees ask the same venue, timing and parking questions",
        category: "repeat-questions",
        nodes: ["ai-agent", "whatsapp"],
        workflow: ["AI answers event FAQs on WhatsApp from your event sheet"],
        minutesSaved: 2,
        basis: lead(1),
      },
      {
        id: "vd",
        label: "Vendor and team updates lost in WhatsApp groups",
        category: "scattered-data",
        nodes: ["sheet", "dashboard", "whatsapp"],
        workflow: ["One task board per event, daily summary posted to the group"],
        minutesSaved: 10,
        basis: staff(5),
      },
      {
        id: "mc",
        label: "Missed calls from new clients never get returned",
        category: "missed-calls",
        nodes: ["whatsapp", "lead", "crm"],
        workflow: ["Missed call → WhatsApp with portfolio link → logged in CRM"],
        minutesSaved: 4,
        basis: lead(0.2),
      },
      {
        id: "rp",
        label: "No report after the event: footfall, leads, spend",
        category: "no-reports",
        nodes: ["analytics", "dashboard"],
        workflow: ["Post-event report built from registrations, scans and spend"],
        minutesSaved: 120,
        basis: staff(0.5),
      },
    ],
  },
  {
    id: "other",
    code: "ot",
    label: "Other services",
    pains: [
      {
        id: "ll",
        label: "Leads come on WhatsApp and get lost",
        category: "lost-leads",
        nodes: ["whatsapp", "lead", "crm"],
        workflow: ["Every WhatsApp and website enquiry saved to one CRM"],
        minutesSaved: 4,
        basis: lead(1),
      },
      {
        id: "sf",
        label: "Follow-ups depend on someone remembering",
        category: "slow-follow-ups",
        nodes: ["crm", "whatsapp", "email"],
        workflow: ["Follow-up tasks and WhatsApp nudges scheduled automatically"],
        minutesSaved: 4,
        basis: lead(0.8),
      },
      {
        id: "mc",
        label: "Missed calls never get a call back",
        category: "missed-calls",
        nodes: ["whatsapp", "lead", "crm"],
        workflow: ["Missed call → WhatsApp reply within a minute → logged in CRM"],
        minutesSaved: 4,
        basis: lead(0.25),
      },
      {
        id: "iv",
        label: "Invoices made by hand in Excel",
        category: "manual-invoices",
        nodes: ["invoice", "sheet", "email"],
        workflow: ["Invoices generated from the job record, payment reminders sent"],
        minutesSaved: 5,
        basis: staff(10),
      },
      {
        id: "rq",
        label: "Answering the same questions all day",
        category: "repeat-questions",
        nodes: ["ai-agent", "whatsapp"],
        workflow: ["AI answers common questions from your approved answers, hands over the rest"],
        minutesSaved: 2,
        basis: lead(1.5),
      },
      {
        id: "ap",
        label: "Appointments fixed on calls, people don't show up",
        category: "no-shows",
        nodes: ["booking", "whatsapp"],
        workflow: ["Booking link with reminders and one-tap reschedule"],
        minutesSaved: 3,
        basis: lead(0.5),
      },
      {
        id: "sd",
        label: "Customer details scattered across phones, sheets and notebooks",
        category: "scattered-data",
        nodes: ["crm", "sheet"],
        workflow: ["One customer list, synced with the sheets your team already uses"],
        minutesSaved: 5,
        basis: staff(10),
      },
      {
        id: "rp",
        label: "No weekly report on enquiries and sales",
        category: "no-reports",
        nodes: ["dashboard", "analytics"],
        workflow: ["Weekly dashboard of enquiries, conversions and revenue"],
        minutesSaved: 60,
        basis: staff(1),
      },
    ],
  },
];

export const INDUSTRY_BY_ID: Record<IndustryId, Industry> = Object.fromEntries(
  INDUSTRIES.map((i) => [i.id, i]),
) as Record<IndustryId, Industry>;

// ── Inputs and limits ────────────────────────────────────────────────────

export const LIMITS = {
  leads: { min: 5, max: 500, step: 5, default: 40 },
  team: { min: 1, max: 20, step: 1, default: 2 },
  wage: { min: 50, max: 5000, default: 250 },
} as const;

export const INR_PER_USD = 85;
export const WEEKS_PER_MONTH = 4.33;
export const REALISATION = 0.6;
export const CAP_SHARE = 0.4;
export const ADMIN_HOURS_PER_WEEK = 40;

export type Currency = "inr" | "usd";

export interface SystemState {
  industry: IndustryId | null;
  pains: string[];
  leads: number;
  team: number;
  wage: number;
  currency: Currency;
}

export const DEFAULT_STATE: SystemState = {
  industry: null,
  pains: [],
  leads: LIMITS.leads.default,
  team: LIMITS.team.default,
  wage: LIMITS.wage.default,
  currency: "inr",
};

export function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function selectedPains(state: SystemState): Pain[] {
  if (!state.industry) return [];
  const industry = INDUSTRY_BY_ID[state.industry];
  return industry.pains.filter((p) => state.pains.includes(p.id));
}

export interface Blueprint {
  nodes: NodeId[];
  workflow: string[];
  hoursPerMonth: number;
  /** In rupees. */
  valuePerMonthInr: number;
  /** True when the 40% cap kicked in. */
  capped: boolean;
}

export function buildBlueprint(state: SystemState): Blueprint {
  const pains = selectedPains(state);
  const nodeSet = new Set<NodeId>(pains.flatMap((p) => p.nodes));
  const nodes = NODES.map((n) => n.id).filter((id) => nodeSet.has(id));
  const workflow = pains.flatMap((p) => p.workflow);

  const leads = clamp(state.leads, LIMITS.leads.min, LIMITS.leads.max);
  const team = clamp(state.team, LIMITS.team.min, LIMITS.team.max);
  const wage = clamp(state.wage, LIMITS.wage.min, LIMITS.wage.max);

  const weeklyMinutes = pains.reduce((sum, p) => {
    const times = p.basis.per === "lead" ? leads * p.basis.share : team * p.basis.times;
    return sum + times * p.minutesSaved;
  }, 0);

  const raw = (weeklyMinutes / 60) * WEEKS_PER_MONTH * REALISATION;
  const cap = team * ADMIN_HOURS_PER_WEEK * WEEKS_PER_MONTH * CAP_SHARE;
  const capped = raw > cap;
  const hoursPerMonth = Math.floor(Math.min(raw, cap));

  return {
    nodes,
    workflow,
    hoursPerMonth,
    valuePerMonthInr: Math.round(hoursPerMonth * wage),
    capped,
  };
}

// ── Formatting ───────────────────────────────────────────────────────────

export function formatMoney(inr: number, currency: Currency): string {
  if (currency === "usd") {
    return "$" + Math.round(inr / INR_PER_USD).toLocaleString("en-US");
  }
  return "₹" + Math.round(inr).toLocaleString("en-IN");
}

// ── Shareable link encoding ──────────────────────────────────────────────
//
// ?sys=<base64url of "1~<industry code>~<pain ids joined by .>~<leads>~<team>~<wage>~<i|u>">
// Example: "1~cl~wl.ns~40~2~250~i" → "MX5jbH53bC5uc340MH4yfjI1MH5p"
// Version 1. Unknown pain ids are dropped and numbers are clamped on decode,
// so an old or edited link never breaks the page.

const VERSION = "1";

function toBase64Url(s: string): string {
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
}

export function encodeSystem(state: SystemState): string | null {
  if (!state.industry) return null;
  const code = INDUSTRY_BY_ID[state.industry].code;
  const payload = [
    VERSION,
    code,
    state.pains.join("."),
    Math.round(state.leads),
    Math.round(state.team),
    Math.round(state.wage),
    state.currency === "usd" ? "u" : "i",
  ].join("~");
  return toBase64Url(payload);
}

export function decodeSystem(encoded: string): SystemState | null {
  try {
    if (encoded.length > 200) return null;
    const parts = fromBase64Url(encoded).split("~");
    if (parts.length !== 7 || parts[0] !== VERSION) return null;
    const [, code, painStr, leads, team, wage, cur] = parts;
    const industry = INDUSTRIES.find((i) => i.code === code);
    if (!industry) return null;
    const validIds = new Set(industry.pains.map((p) => p.id));
    const pains = painStr
      .split(".")
      .filter((id) => validIds.has(id))
      .filter((id, i, arr) => arr.indexOf(id) === i);
    return {
      industry: industry.id,
      pains,
      leads: clamp(Number(leads), LIMITS.leads.min, LIMITS.leads.max),
      team: clamp(Number(team), LIMITS.team.min, LIMITS.team.max),
      wage: clamp(Number(wage), LIMITS.wage.min, LIMITS.wage.max),
      currency: cur === "u" ? "usd" : "inr",
    };
  } catch {
    return null;
  }
}

// ── Pain matching (terminal `solve "<pain>"`) ────────────────────────────

function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bigrams(s: string): string[] {
  const t = ` ${s} `;
  const out: string[] = [];
  for (let i = 0; i < t.length - 1; i++) out.push(t.slice(i, i + 2));
  return out;
}

/** Sørensen–Dice similarity on character bigrams, 0..1. */
function dice(a: string, b: string): number {
  if (!a || !b) return 0;
  const A = bigrams(a);
  const B = bigrams(b);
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

/** Best-matching pain category for free text, or null if nothing is close. */
export function matchPainCategory(input: string): PainCategory | null {
  const q = normalise(input);
  if (!q) return null;
  let best: { id: PainCategory; score: number } | null = null;
  for (const cat of PAIN_CATEGORIES) {
    for (const alias of cat.aliases) {
      const a = normalise(alias);
      let score = dice(q, a);
      if (q === a) score = 2;
      else if ((q.length >= 4 && a.includes(q)) || (a.length >= 4 && q.includes(a)))
        score = Math.max(score, 0.9);
      if (!best || score > best.score) best = { id: cat.id, score };
    }
  }
  return best && best.score >= 0.5 ? best.id : null;
}

export function painCategoryLabel(id: PainCategory): string {
  return PAIN_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function isPainCategory(v: unknown): v is PainCategory {
  return typeof v === "string" && PAIN_CATEGORIES.some((c) => c.id === v);
}
