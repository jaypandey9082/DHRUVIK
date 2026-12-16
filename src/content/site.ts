/**
 * Site-wide copy and facts for DHRUVIK.
 * Rule: only real numbers. Anything not confirmed carries a TODO(Jay).
 * Media-company work is anonymised: never name the company, its brands or servers.
 */

export const site = {
  name: "DHRUVIK",
  url: "https://dhruvik.co.in",
  tagline: "We solve business problems with AI that works.",
  description:
    "DHRUVIK is a Mumbai AI studio. We automate repeat work, build apps, internal tools and websites, and make AI videos and visuals, for businesses that still run on spreadsheets and WhatsApp. Working with clients anywhere.",
  location: {
    city: "Mumbai",
    region: "Maharashtra",
    country: "India",
    countryCode: "IN",
    note: "Mumbai, India. Working with clients anywhere.",
  },
  contact: {
    whatsappNumber: "917275791292",
    // TODO(Jay): set a business email (e.g. hello@dhruvik.co.in) once the mailbox exists.
    // While this is null the site shows WhatsApp only: no email links, no email option in forms.
    email: null as string | null,
  },
  founder: {
    name: "Jay Pandey",
    role: "Founder",
    linkedin: "https://www.linkedin.com/in/jaypandey9082",
  },
  defaultWhatsappMessage: "Hi DHRUVIK, I'd like a free AI audit for my business.",
  auditWhatsappMessage: "Hi DHRUVIK, I'd like to book the free 30-minute AI audit.",
} as const;

/** The entry offer, named the same everywhere. */
export const auditName = "Free AI audit";
export const auditNameLong = "Free AI audit (30 min)";

export const nav = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Process", href: "/#process" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/** Real numbers only, one fact per pillar. `value` gets the marker. */
export const proof = [
  {
    pillar: "Automate",
    value: "~60%",
    label: "less manual work on client workflows, across 5+ client projects",
  },
  {
    pillar: "Build",
    value: "8+",
    label: "internal products our founder shipped in 2026 for a large Indian media company",
  },
  {
    pillar: "Create",
    value: "15+",
    label: "automated checks on every audio ad, in a QC pipeline we built. Our AI video samples on this page are labelled spec work.",
  },
] as const;

export const hero = {
  eyebrow: "Automate · Build · Create",
  // The last phrase is set in Instrument Serif italic.
  titleLead: "Too many tools, too much manual work. We build the one AI system that",
  titleAccent: "runs it.",
  tagline: "We solve business problems with AI that works.",
  sub: "Automations, apps, RAG systems, websites and AI content, built by a Mumbai studio.",
  primaryCta: "WhatsApp us",
  secondaryCta: auditName,
  proofLine: "~60% less manual work across 5+ client projects · 8+ products shipped in 2026 · Mumbai, working globally",
} as const;

export const problemsSection = {
  eyebrow: "Start with the problem",
  title: "Where is the time going?",
  intro:
    "Pick the part of your business that feels slowest. Each card shows what we would build, roughly how long it takes and whether we have built it before.",
} as const;

export type StoryBeat = {
  beat: "capture" | "flow" | "dive" | "operate";
  index: string;
  label: string;
  title: string;
  body: string;
  points?: string[];
};

export const story: StoryBeat[] = [
  {
    beat: "capture",
    index: "01",
    label: "Connect",
    title: "Your tools, data and people in one system.",
    body: "Enquiries, invoices, spreadsheets, WhatsApp chats and the apps your team already pays for get connected to one database. Each record keeps where it came from and who touched it, so nothing lives only in one person's phone or inbox.",
    points: ["WhatsApp, email and website forms", "Sheets, invoices and PDFs", "Your CRM or accounting tool", "The people who approve things"],
  },
  {
    beat: "flow",
    index: "02",
    label: "Automate",
    title: "The repeat work runs on its own.",
    body: "Leads get a reply and a follow-up on time. Invoices and forms become rows in your database. The Monday report is ready before anyone asks for it. AI does the reading and drafting, and a person approves anything risky.",
    points: ["Follow-ups", "Documents to data", "Reports", "Approvals"],
  },
  {
    beat: "dive",
    index: "03",
    label: "Under the hood",
    title: "Built with the same engineering as much bigger systems.",
    body: "In 2026 our founder built and shipped 8+ internal products for a large Indian media company. Three of them, anonymised:",
  },
  {
    beat: "operate",
    index: "04",
    label: "Run",
    title: "Then it keeps running.",
    body: "A dashboard shows what ran and what failed. Behind it sit nightly backups, monitoring and a written runbook, so the system does not depend on anyone's memory, ours included.",
    points: ["Live dashboards", "Nightly backups", "Alerts when something fails", "Runbooks your team can follow"],
  },
];

/** Case studies shown inside the dark "dive" beat. Slugs from work.ts. */
export const diveCaseSlugs = [
  "finance-reconciliation",
  "music-library-search",
  "audio-ad-qc",
] as const;

/** "AI in action": three tabbed demos. All run in the browser on made-up data. */
export const aiInAction = {
  eyebrow: "AI in action",
  title: "Try three systems we build.",
  intro: "Each demo runs in your browser on made-up data. Nothing is sent or stored.",
  tabs: [
    {
      id: "whatsapp",
      label: "WhatsApp lead qualifier",
      blurb:
        "Pick a message. The system reads it, fills in the lead record and drafts a reply that waits for your approval.",
      service: "/services/whatsapp-crm-lead-systems",
    },
    {
      id: "invoice",
      label: "Invoice → data",
      blurb:
        "A sample invoice turns into structured data: vendor, dates, line items and totals, ready for your accounts sheet.",
      service: "/services/ai-automation",
    },
    {
      id: "docs",
      label: "Ask your documents",
      blurb:
        "A small RAG system: ask a question about a set of sample documents and the answer cites the passages it used, so your team can check it.",
      service: "/services/rag-knowledge-systems",
    },
  ],
} as const;

export const pillarsSection = {
  eyebrow: "What we do",
  titleLead: "Three ways we take work off your",
  titleAccent: "plate.",
  lead: "Most clients start with one problem and add more later. Everything shares the same data, so nothing has to be typed twice.",
} as const;

export const creativeSection = {
  eyebrow: "Create",
  titleLead: "AI videos and visuals, labelled and",
  titleAccent: "approved by a person.",
  intro:
    "Spec work for made-up brands, to show the range: a logo sting, three short reels and an explainer. Each piece is labelled as spec work, and none of it uses a real person's face or voice.",
  videoLink: "AI video production",
  policyLink: "Our responsible AI policy",
} as const;

export const caseTeaser = {
  eyebrow: "Selected work",
  title: "Systems that are live and in use.",
  lead: "Built by our founder in 2026 for a large Indian media company, for finance, product and content teams. Names are left out; the engineering is what we bring to every client.",
} as const;

export const process = {
  eyebrow: "How we work",
  title: "You see it working before you pay for the full build.",
  steps: [
    {
      index: "01",
      title: "Free audit",
      duration: "30 minutes, free",
      body: "We look at where your team's time goes: leads, documents, reports, content. You get a short written list of what to fix first, and whether AI is the right fix at all.",
    },
    {
      index: "02",
      title: "Fixed-price pilot",
      duration: "2 to 4 weeks",
      body: "We build one workflow or one feature on your real data, for a price agreed up front. You see it working before you commit to more.",
    },
    {
      index: "03",
      title: "Build",
      duration: "Scoped after the pilot",
      body: "We grow the pilot into the full system, app or content pack. A fixed scope, and a working demo every week instead of slides.",
    },
    {
      index: "04",
      title: "Run & support",
      duration: "Ongoing, if you want it",
      body: "We deploy it, train your team, write the runbook and stay on call for fixes and changes. You own the code, the accounts and the files.",
    },
  ],
} as const;

export const founderLine = {
  quoteLead: "You talk to the person who writes the code.",
  quoteAccent: "No account managers, no handoffs.",
  name: "Jay Pandey",
  role: "Founder, DHRUVIK",
  linkLabel: "Jay on LinkedIn",
} as const;

export const engagements = {
  eyebrow: "Engagements",
  title: "Pick a starting point.",
  sub: "Every business is different, so we quote after a free call. You get a written scope and a fixed price before any work starts.",
  priceNote: "Custom quote after a free call",
  items: [
    {
      name: "AI pilot",
      duration: "2 to 3 weeks",
      fit: "One workflow that eats your team's week, automated and running on your real data.",
      includes: [
        "One workflow, end to end",
        "AI for the reading, sorting or drafting",
        "Human approval where it matters",
        "Logs, alerts and a handover document",
      ],
      featured: true,
    },
    {
      name: "App / MVP",
      duration: "About 6 weeks",
      fit: "You need a web or mobile app, an internal tool or the first version of a product.",
      includes: [
        "Clickable design before code",
        "Web app, PWA or iOS/Android app",
        "Logins, roles and an admin panel",
        "Deployed, with the code in your name",
      ],
    },
    {
      name: "AI creative pack",
      duration: "About 5 days",
      fit: "You need ads, reels or product visuals faster than a traditional shoot allows.",
      includes: [
        "4 to 6 short ads, or one product shoot",
        "Scripts, edits and captions in your brand style",
        "Realistic AI shots labelled",
        "A rights note with the delivery",
      ],
    },
    {
      name: "Care plan",
      duration: "Monthly",
      fit: "You already have a system or site and want someone to keep it healthy.",
      includes: [
        "Monitoring and nightly backups",
        "Fixes and small changes each month",
        "A monthly check-in on what to improve next",
      ],
    },
  ],
} as const;

export const auditCta = {
  eyebrow: auditNameLong,
  title: "Thirty minutes. A written list of what to fix first.",
  body: "Tell us where your team's time goes: leads, documents, reports, content, or an app you wish existed. We'll tell you what AI can take off your plate, roughly what it costs and what you can fix yourself for free.",
  cta: "Book the free AI audit",
  lookAt: ["where your team's hours go", "where your data lives", "which tools you already pay for", "what gets missed or done twice"],
  leaveWith: ["a ranked list of what to fix first", "a rough cost range for each item"],
} as const;

export type FaqItem = { q: string; a: string; link?: { href: string; label: string } };

export const faq: FaqItem[] = [
  {
    q: "How much does it cost?",
    a: "It depends on the scope, so we quote after the free AI audit. You get a written scope and a fixed price before any work starts. Most clients begin with a fixed-price pilot of one workflow, and we'll tell you if a cheaper off-the-shelf tool would do the job.",
  },
  {
    q: "How long does a project take?",
    a: "Most projects take 2 to 6 weeks. A pilot of one workflow takes 2 to 3 weeks, an app or MVP about 6 weeks, and an AI creative pack about 5 days. You see working software or first cuts every week.",
  },
  {
    q: "Where does my data live, and is it safe?",
    a: "In accounts you own: your database, your WhatsApp Business account, your cloud or your own servers. Our founder has built systems that run fully on a company's own servers because the data could not leave the building. We process data locally by default and use cloud AI tools only if you agree. Access uses separate logins, sensitive actions are logged, and backups run every night.",
  },
  {
    q: "Who maintains it after launch?",
    a: "Either your team, using the runbook we write, or us on a care plan. You keep the code and every account either way, so you are never locked in.",
  },
  {
    q: "Do you build iOS and Android apps?",
    a: "Yes. We build mobile apps with Expo and React Native, so one codebase covers iOS and Android. If you don't need an app store listing, a PWA (a web app that installs on the phone) is quicker to ship.",
    link: { href: "/services/app-development", label: "App development" },
  },
  {
    q: "Which AI tools do you use?",
    a: "Claude, OpenAI and Gemini models, plus open models we can run locally on our machines or your servers. Local processing is the default for sensitive data. Around them we use n8n and Python for workflows, and Next.js, FastAPI and Postgres for apps. We pick what fits your budget and what your team can live with.",
  },
  {
    q: "Who owns the AI videos you make, and are they labelled?",
    // TODO(Jay): confirm the ownership wording before launch.
    a: "You own them once the project is paid for, and every delivery comes with a rights note listing the tools and any licensed material used. Realistic AI visuals and voices are labelled, following India's IT Rules on synthetic content, ASCI's guidelines on AI in advertising and each platform's rules.",
    link: { href: "/responsible-ai", label: "Our responsible AI policy" },
  },
  {
    q: "Will you use my photos or voice?",
    a: "Only with your written consent, scoped to the project: which photos or recordings, for which videos and for how long. You can withdraw it at any time. We never imitate celebrities or anyone who hasn't agreed in writing.",
    link: { href: "/responsible-ai", label: "Our responsible AI policy" },
  },
  {
    q: "Do you work with businesses outside Mumbai?",
    a: "Yes. We are based in Mumbai and work over WhatsApp and video calls with clients anywhere.",
  },
];

export const closeBeat = {
  title: "Tell us what's eating your week. We'll show you what to fix first.",
  body: "Send a WhatsApp message or book the free AI audit. You'll hear back from the founder.",
} as const;

// TODO(Jay): add a testimonials section once real client quotes (with permission) exist.
export const testimonials: { quote: string; name: string; role: string }[] = [];

export const about = {
  title: "An AI studio for businesses that have outgrown spreadsheets.",
  intro:
    "DHRUVIK is a Mumbai studio that solves business problems with AI. We automate repeat work, build apps, internal tools and websites, and make AI videos and visuals for marketing. Most of our clients run on WhatsApp groups, spreadsheets and one person who remembers everything. We replace the remembering with software your team can understand.",
  paragraphs: [
    "We started in 2024 building websites and automations for small businesses. Once the leads were sorted, clients kept asking for the next thing: read these invoices, build this report, make an app for our customers, make ads for this launch. So we now do all of it, and connect the pieces so nothing is typed twice.",
    "In 2026 our founder also built and shipped 8+ internal products for a large Indian media company: finance reconciliation with approvals and audit logs, AI search over a music library, analytics for a subscription product and automated quality checks for audio ads, among others. We describe that work without names. The same engineering goes into every DHRUVIK project, whatever its size.",
  ],
  founder: {
    heading: "Founded by Jay Pandey",
    // TODO(Jay): check this bio line before launch.
    body: "Jay is an AI engineer. He designs and writes the systems DHRUVIK ships, from the database to the WhatsApp message your customer receives, and he is the person you talk to from the first call to handover.",
  },
  principles: [
    {
      title: "Plain scope, fixed price",
      body: "You know what you are getting and what it costs before we start.",
    },
    {
      title: "You own everything",
      body: "Code, accounts, data and files stay in your name. No lock-in.",
    },
    {
      title: "Built to be run",
      body: "Backups, logs and a runbook ship with every system, not as an extra.",
    },
    {
      title: "Honest advice",
      body: "If a cheap off-the-shelf tool solves it, we'll say so in the audit.",
    },
    {
      title: "Labelled AI content",
      body: "Realistic AI visuals are labelled, and nobody's face or voice is used without written consent.",
    },
    {
      title: "Local first",
      body: "Your data is processed locally by default. Cloud AI tools are used only if you opt in.",
    },
  ],
} as const;

export const auditPage = {
  eyebrow: "Free · 30 minutes · Video call or WhatsApp",
  title: "A free AI audit for your business.",
  sub: "In thirty minutes we look at where your team's time goes and what AI could take off your plate. Then we send you a written list of what to fix first.",
  youGet: [
    "A ranked, written list of the problems worth fixing",
    "For each one: automation, an app, AI content, or a cheaper tool you can buy",
    "A rough effort and cost range for each item",
    "An honest answer if you don't need us",
  ],
  forWho: [
    "Leads come in on WhatsApp, Instagram or your website and some slip through",
    "Your team types data from invoices, forms or sheets every day",
    "You need an app or internal tool and don't know where to start",
    "You need more ads, reels or product visuals than your team can make",
    "Your numbers live in five places and nobody trusts the report",
  ],
  prepare:
    "Nothing formal. It helps to know which tools your team uses and roughly how many hours a week the problem takes.",
  noPitch:
    "There is no obligation to hire us. Many audits end with a list you can do yourself.",
  pickedProblem: "You picked this on our site:",
} as const;

export const contactPage = {
  title: "Tell us what you want to fix.",
  sub: "Fill this in and it opens WhatsApp or your email app with the message ready to send. Nothing is stored on this website.",
} as const;

/** /responsible-ai. Plain policy, dated. No specific law sections we can't verify. */
export const responsibleAi = {
  eyebrow: "Policy · December 2026",
  title: "How we use AI in creative work.",
  lead: "Our Create work uses AI to make videos, voices, avatars and product visuals. These are the rules we follow on every project, and the ones you can hold us to.",
  updated: "Last updated: December 2026",
  points: [
    {
      title: "Realistic AI content is labelled",
      body: "If a video, image or voice could be mistaken for a real person, place or event, it carries a visible AI label. We follow India's IT Rules on synthetic content, ASCI's guidelines on AI in advertising and the labelling rules of each platform it runs on.",
    },
    {
      title: "No likeness or voice without written consent",
      body: "We use a real person's face or voice only with their written consent, which says what it may be used for and for how long. They can withdraw it at any time, and we then delete the avatar and voice files we hold. We never imitate celebrities, public figures or anyone who hasn't agreed.",
    },
    {
      title: "Nothing fake about results",
      body: "We don't make fake testimonials, fake customer reviews, invented results or locations a business doesn't have. If an ad needs a customer story, it uses a real customer who has agreed to it.",
    },
    {
      title: "Local first, cloud only with your opt-in",
      body: "We process your files on our own machines by default. Cloud AI tools are used only when you opt in for that project, and we tell you which ones.",
    },
    {
      title: "Every delivery has a rights note",
      body: "It lists the AI tools used, any licensed music, stock or fonts, and what you are allowed to do with the files.",
    },
    {
      title: "A person approves every frame",
      body: "Nothing goes out straight from a model. A person on our team reviews every frame and every line of audio before delivery, and you approve it before it is published.",
    },
    {
      title: "Product visuals match the real product",
      body: "AI product shots start from photos of the actual item. They don't add features, colours, sizes or results the product doesn't have.",
    },
  ],
  contact: "Questions about this policy, or a concern about something we made? Write to us and the founder will reply.",
} as const;
