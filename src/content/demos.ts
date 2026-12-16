/**
 * "Watch a lead get qualified" demo: scripted presets.
 *
 * Today the results are scripted and run in the browser. In phase 2 a server
 * route will qualify a typed message with a real model and return the same
 * shape, validated by QualificationSchema. Swap `scriptedQualifier` for a
 * function with the same `Qualifier` signature and the UI keeps working.
 * Real demo messages are never stored.
 *
 * All names, numbers and businesses below are made up.
 */
import * as z from "zod/mini";

export const QualificationSchema = z.object({
  intent: z.string().check(z.maxLength(120)),
  /** Free text, null when the customer did not mention money. */
  budget: z.nullable(z.string().check(z.maxLength(60))),
  urgency: z.enum(["low", "medium", "high"]),
  leadScore: z.int().check(z.minimum(0), z.maximum(100)),
  nextStep: z.string().check(z.maxLength(160)),
  /** Reply drafted for a human to approve before it is sent. */
  draftReply: z.string().check(z.maxLength(600)),
});

export type Qualification = z.infer<typeof QualificationSchema>;

/** The phase-2 contract: message in, validated qualification out. */
export type Qualifier = (message: string) => Promise<Qualification>;

export interface DemoPreset {
  id: string;
  /** Chip label. */
  label: string;
  business: { name: string; initials: string; kind: string };
  customer: { name: string; phone: string; source: string };
  message: string;
  time: string;
  /** CRM card details that come from the business's own setup. */
  crm: { owner: string; tags: string[]; stage: string };
  result: Qualification;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "clinic",
    label: "Clinic appointment",
    business: { name: "Smile Care Dental", initials: "SC", kind: "Dental clinic, Andheri" },
    customer: { name: "Priya M.", phone: "+91 98•••• ••214", source: "WhatsApp" },
    message:
      "Hi, kal evening ko dentist ka appointment mil sakta hai? Daant mein bahut dard hai since 2 days",
    time: "9:41 pm",
    crm: { owner: "Front desk", tags: ["New patient", "Tooth pain"], stage: "Hot" },
    result: {
      intent: "Book appointment for tooth pain",
      budget: null,
      urgency: "high",
      leadScore: 82,
      nextStep: "Offer tomorrow 6:00 or 6:30 pm with Dr. Mehta",
      draftReply:
        "Hi Priya, sorry to hear about the pain. Tomorrow we have 6:00 pm and 6:30 pm free with Dr. Mehta. Reply 1 or 2 and I'll book it.",
    },
  },
  {
    id: "real-estate",
    label: "2BHK in Thane",
    business: { name: "Northgate Realty", initials: "NR", kind: "Real estate, Thane" },
    customer: { name: "Rohan K.", phone: "+91 99•••• ••507", source: "Meta ad → WhatsApp" },
    message:
      "Hello, Thane West mein 2BHK chahiye, budget 85L tak. Ready possession ho toh better. Is weekend site visit ho sakta hai?",
    time: "11:02 am",
    crm: { owner: "Broker: Neha", tags: ["2BHK", "Thane West", "Ready possession"], stage: "Hot" },
    result: {
      intent: "Buy a ready 2BHK in Thane West",
      budget: "Up to ₹85 lakh",
      urgency: "high",
      leadScore: 88,
      nextStep: "Book a weekend site visit, share 2 ready projects under ₹85L",
      draftReply:
        "Hi Rohan, thanks for writing in. We have two ready-possession 2BHKs in Thane West within ₹85L. Shall I book a site visit for Saturday 11 am or Sunday 4 pm?",
    },
  },
  {
    id: "coaching",
    label: "Coaching fees",
    business: { name: "Vidya Path Classes", initials: "VP", kind: "JEE / NEET coaching, Pune" },
    customer: { name: "Mr. Kulkarni", phone: "+91 97•••• ••830", source: "Website → WhatsApp" },
    message:
      "Sir JEE 2028 batch ki fees kitni hai? Installment option hai kya? Beta abhi 10th mein hai.",
    time: "7:15 pm",
    crm: { owner: "Counsellor: Amit", tags: ["JEE 2028", "Parent", "Instalments"], stage: "Warm" },
    result: {
      intent: "Fees and instalments for the JEE 2028 batch",
      budget: "Wants to pay in instalments",
      urgency: "medium",
      leadScore: 64,
      nextStep: "Send the fee sheet and invite to Sunday's free demo class",
      draftReply:
        "Namaste! The JEE 2028 batch fees and instalment plan are in the attached PDF. We also have a free demo class this Sunday at 10 am. Shall I reserve a seat for your son?",
    },
  },
  {
    id: "d2c",
    label: "Bulk D2C order",
    business: { name: "Kesar & Co.", initials: "KC", kind: "Gift hampers, online" },
    customer: { name: "Ankit S.", phone: "+91 90•••• ••142", source: "Instagram → WhatsApp" },
    message:
      "Hi, we need 300 gift hampers for Diwali corporate gifting. Custom branding ho sakti hai? Delivery Pune by 25th Oct. Please share bulk pricing.",
    time: "3:27 pm",
    crm: { owner: "Owner", tags: ["Bulk", "Corporate", "Custom branding"], stage: "Hot" },
    result: {
      intent: "Bulk order: 300 branded Diwali hampers",
      budget: "Asked for bulk pricing",
      urgency: "high",
      leadScore: 91,
      nextStep: "Send a bulk quote today and alert the owner",
      draftReply:
        "Hi Ankit, yes, we do custom branding. For 300 hampers delivered to Pune by 25 Oct, I'll send a quote with three hamper options today. Could you share your logo and a budget per hamper?",
    },
  },
];

/**
 * Scripted stand-in for the phase-2 qualifier. Looks the message up in the
 * presets and validates the result with the same schema a server route would.
 */
export const scriptedQualifier: Qualifier = async (message) => {
  const preset = DEMO_PRESETS.find((p) => p.message === message);
  if (!preset) throw new Error("No scripted result for this message");
  return QualificationSchema.parse(preset.result);
};

// ════════════════════════════════════════════════════════════════════════
// "Invoice → structured data" demo (InvoiceDemo). Scripted, runs in the
// browser, nothing is uploaded. Vendors, GSTINs and amounts are made up.
// ════════════════════════════════════════════════════════════════════════

export interface InvoiceLine {
  item: string;
  qty: number;
  /** Rate in ₹. */
  rate: number;
  /** Amount printed on the invoice. Usually qty × rate; one sample has a typo on purpose. */
  printed?: number;
}

export interface ExtractedField {
  key: string;
  label: string;
  value: string;
  /** 0..1 */
  confidence: number;
  /** Set when a person has to check this field before it is posted. */
  review?: string;
}

export interface InvoiceSample {
  id: string;
  /** Chip label. */
  label: string;
  /** How the document arrived. */
  source: string;
  vendor: { name: string; address: string; gstin: string };
  buyer: { name: string; gstin: string };
  number: string;
  date: string;
  /** Empty when the invoice doesn't print one. */
  due: string;
  lines: InvoiceLine[];
  tax: { kind: "cgst+sgst" | "igst"; rate: number };
  destination: string;
  fields: ExtractedField[];
}

const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatInr = inr;

export function invoiceTotals(s: Pick<InvoiceSample, "lines" | "tax">) {
  const subtotal = s.lines.reduce((sum, l) => sum + (l.printed ?? l.qty * l.rate), 0);
  const tax = Math.round(subtotal * s.tax.rate) / 100;
  return { subtotal, tax, total: subtotal + tax };
}

type InvoiceDraft = Omit<InvoiceSample, "fields"> & {
  confidence: Record<string, number>;
  review: { key: string; reason: string; value?: string };
};

function withFields(d: InvoiceDraft): InvoiceSample {
  const { subtotal, tax, total } = invoiceTotals(d);
  const taxLabel = d.tax.kind === "igst" ? `IGST ${d.tax.rate}%` : `CGST + SGST ${d.tax.rate / 2}% each`;
  const base: Omit<ExtractedField, "confidence">[] = [
    { key: "vendor_name", label: "Vendor", value: d.vendor.name },
    { key: "vendor_gstin", label: "Vendor GSTIN", value: d.vendor.gstin },
    { key: "invoice_no", label: "Invoice no.", value: d.number },
    { key: "invoice_date", label: "Invoice date", value: d.date },
    { key: "due_date", label: "Due date", value: d.due || "Not printed" },
    { key: "line_items", label: "Line items", value: `${d.lines.length} items` },
    { key: "subtotal", label: "Taxable value", value: inr(subtotal) },
    { key: "tax", label: taxLabel, value: inr(tax) },
    { key: "total", label: "Total", value: inr(total) },
  ];
  const { confidence, review, ...rest } = d;
  return {
    ...rest,
    fields: base.map((f) => ({
      ...f,
      value: f.key === review.key && review.value ? review.value : f.value,
      confidence: confidence[f.key] ?? 0.98,
      review: f.key === review.key ? review.reason : undefined,
    })),
  };
}

export const INVOICE_SAMPLES: InvoiceSample[] = [
  withFields({
    id: "print",
    label: "Printing bill (PDF)",
    source: "PDF from email",
    vendor: { name: "Shree Ganesh Print House", address: "Unit 14, Saket Estate, Bhiwandi, MH", gstin: "27ABCDE1234F1Z5" },
    buyer: { name: "Northgate Realty", gstin: "27PQRST6789K1Z2" },
    number: "SGP/26-27/0418",
    date: "12 Dec 2026",
    due: "",
    lines: [
      { item: "A5 flyers, 130 gsm, 2 sides", qty: 2000, rate: 2.4 },
      { item: "Roll-up standee, 6 × 3 ft", qty: 4, rate: 1450 },
      { item: "Visiting cards, matte", qty: 1000, rate: 1.1 },
    ],
    tax: { kind: "cgst+sgst", rate: 18 },
    destination: "Tally",
    confidence: { vendor_name: 0.99, vendor_gstin: 0.98, invoice_no: 0.97, invoice_date: 0.96, due_date: 0.58, line_items: 0.95 },
    review: {
      key: "due_date",
      value: "11 Jan 2027 (assumed)",
      reason: "No due date on the invoice. Assumed 30 days from the invoice date, as set for this vendor.",
    },
  }),
  withFields({
    id: "courier",
    label: "Courier bill (scan)",
    source: "Scanned copy on WhatsApp",
    vendor: { name: "Swift Lane Logistics", address: "42, 3rd Cross, Peenya, Bengaluru, KA", gstin: "29LMNOP4321Q1Z8" },
    buyer: { name: "Kesar & Co.", gstin: "27KLMNO2468R1Z4" },
    number: "SLL-INV-77215",
    date: "05 Dec 2026",
    due: "20 Dec 2026",
    lines: [
      { item: "Express parcel, up to 2 kg", qty: 46, rate: 180 },
      { item: "Doorstep pickup", qty: 4, rate: 250 },
    ],
    tax: { kind: "igst", rate: 18 },
    destination: "Google Sheets",
    confidence: { vendor_name: 0.97, vendor_gstin: 0.62, invoice_no: 0.94, invoice_date: 0.93, due_date: 0.91, line_items: 0.92 },
    review: {
      key: "vendor_gstin",
      reason: "Two characters are blurred in the scan. Read as 29LMNOP4321Q1Z8; check it against the vendor list.",
    },
  }),
  withFields({
    id: "packaging",
    label: "Packaging (photo)",
    source: "Phone photo of a paper bill",
    vendor: { name: "Patel Box & Board", address: "Plot 9, GIDC Sachin, Surat, GJ", gstin: "24RSTUV1357W1Z6" },
    buyer: { name: "Kesar & Co.", gstin: "27KLMNO2468R1Z4" },
    number: "PBB/1187",
    date: "09 Dec 2026",
    due: "08 Jan 2027",
    lines: [
      { item: "Kraft mailer box, 12 × 9 × 4 in", qty: 500, rate: 21.5 },
      { item: "Tissue paper, printed", qty: 1000, rate: 3.2, printed: 3020 },
      { item: "Brand sticker, 2 in round", qty: 1000, rate: 1.4 },
    ],
    tax: { kind: "igst", rate: 18 },
    destination: "Tally",
    confidence: { vendor_name: 0.95, vendor_gstin: 0.96, invoice_no: 0.9, invoice_date: 0.94, due_date: 0.92, line_items: 0.71, subtotal: 0.74 },
    review: {
      key: "line_items",
      reason: "Line 2: 1,000 × ₹3.20 is ₹3,200, but the bill says ₹3,020. Totals use the printed amount until you confirm.",
    },
  }),
];

// ════════════════════════════════════════════════════════════════════════
// "Ask your documents" demo (AskDocsDemo). A tiny scripted RAG answer with
// citations. The company, its policies and prices are made up.
// ════════════════════════════════════════════════════════════════════════

export interface DocPassage {
  id: string;
  /** Section label, e.g. "§2 Casual leave". */
  section: string;
  text: string;
}

export interface CompanyDoc {
  id: string;
  title: string;
  kind: string;
  passages: DocPassage[];
}

/** Part of an answer. `cite` is a passage id; the UI numbers citations in order. */
export interface AnswerSegment {
  text: string;
  cite?: string;
}

export interface DocQuestion {
  id: string;
  question: string;
  answer: AnswerSegment[];
  /** True when the documents don't cover the question. */
  notFound?: boolean;
}

export const DOCS_COMPANY = "Kesar & Co. (made up)";

export const COMPANY_DOCS: CompanyDoc[] = [
  {
    id: "leave",
    title: "Leave policy 2026",
    kind: "HR · PDF",
    passages: [
      { id: "leave-1", section: "§2 Casual leave", text: "Every full-time employee gets 8 casual leaves per calendar year, credited on 1 January." },
      { id: "leave-2", section: "§3 Carry over", text: "Unused casual leave lapses on 31 December. Earned leave can carry over, up to 30 days." },
      { id: "leave-3", section: "§5 Sick leave", text: "Sick leave of more than 2 days in a row needs a doctor's note, sent to HR within a week." },
    ],
  },
  {
    id: "refund",
    title: "Refund SOP",
    kind: "Support · Doc",
    passages: [
      { id: "refund-1", section: "Step 1", text: "Full refunds are allowed within 7 days of delivery if the hamper is unopened." },
      { id: "refund-2", section: "Step 2", text: "After 7 days, offer store credit only. Do not process a cash refund." },
      { id: "refund-3", section: "Exceptions", text: "Damaged on arrival: full refund at any time if the customer sends a photo within 48 hours of delivery." },
    ],
  },
  {
    id: "prices",
    title: "Price list, Diwali 2026",
    kind: "Sales · Sheet",
    passages: [
      { id: "prices-1", section: "Hampers", text: "Classic hamper ₹1,499. Premium hamper ₹2,999. Prices include GST." },
      { id: "prices-2", section: "Corporate", text: "Custom branding: ₹120 per hamper, on orders of 50 or more. Orders of 100+ get 10% off the hamper price." },
      { id: "prices-3", section: "Delivery", text: "Free delivery within India on orders above ₹5,000. Delivery outside India: not offered yet." },
    ],
  },
];

export const DOC_QUESTIONS: DocQuestion[] = [
  {
    id: "casual-leave",
    question: "How many casual leaves do I get, and do they carry over?",
    answer: [
      { text: "You get 8 casual leaves a year, credited on 1 January", cite: "leave-1" },
      { text: ". They don't carry over: unused casual leave lapses on 31 December", cite: "leave-2" },
      { text: ". Only earned leave carries over, up to 30 days." },
    ],
  },
  {
    id: "late-refund",
    question: "A customer wants a refund 10 days after delivery. What do I do?",
    answer: [
      { text: "Offer store credit, not a cash refund. Full refunds are only allowed within 7 days of delivery", cite: "refund-1" },
      { text: ", and after that the SOP says store credit only", cite: "refund-2" },
      { text: ". One exception: if the hamper arrived damaged and they sent a photo within 48 hours, refund in full", cite: "refund-3" },
      { text: "." },
    ],
  },
  {
    id: "branding-200",
    question: "What does custom branding cost on 200 hampers?",
    answer: [
      { text: "Branding is ₹120 per hamper on orders of 50 or more, so ₹24,000 for 200", cite: "prices-2" },
      { text: ". Orders of 100+ also get 10% off the hamper price", cite: "prices-2" },
      { text: ", so a Classic hamper comes to ₹1,349.10 instead of ₹1,499", cite: "prices-1" },
      { text: "." },
    ],
  },
  {
    id: "notice-period",
    question: "What is the notice period if I resign?",
    notFound: true,
    answer: [
      {
        text: "I can't find that in your documents. The leave policy, refund SOP and price list don't mention notice periods, so I won't guess. Ask HR, or add the employment contract and I'll answer from it.",
      },
    ],
  },
];
