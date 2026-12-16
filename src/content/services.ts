/**
 * Three pillars (Automate / Build / Create) and nine services.
 * Each service gets a page at /services/[slug].
 * No prices anywhere. No invented numbers.
 */

export type PillarId = "automate" | "build" | "create";

export type Pillar = {
  id: PillarId;
  name: string;
  /** Card heading. */
  title: string;
  body: string;
  /** One real fact per pillar. */
  proof: string;
};

export const pillars: Pillar[] = [
  {
    id: "automate",
    name: "Automate",
    title: "Take the repeat work off your team.",
    body: "Workflows, AI agents and WhatsApp lead systems that do the copying, sorting, replying and reporting your team does by hand today.",
    proof: "~60% less manual work on client workflows, across 5+ client projects.",
  },
  {
    id: "build",
    name: "Build",
    title: "Software shaped around how you work.",
    body: "Web and mobile apps, MVPs, RAG systems, internal tools, dashboards and websites. The code and the accounts stay in your name.",
    proof: "8+ internal products shipped by our founder in 2026 for a large Indian media company.",
  },
  {
    id: "create",
    name: "Create",
    title: "AI videos and visuals for your marketing.",
    body: "Short ads, reels, explainers, AI presenters and product visuals. Realistic AI content is labelled, and a person approves every frame.",
    proof: "Labelled spec work on this page, and a QC pipeline we built that runs 15+ checks on every audio ad.",
  },
];

export function getPillar(id: PillarId) {
  return pillars.find((p) => p.id === id)!;
}

export type Service = {
  slug: string;
  pillar: PillarId;
  name: string;
  /** Short line for cards. */
  short: string;
  /** Page H1. */
  headline: string;
  intro: string;
  /** The problem, as signs a visitor recognises. */
  signs: string[];
  build: { title: string; body: string }[];
  deliverables: string[];
  stack: string[];
  timeline: string;
  faq: { q: string; a: string }[];
  /** Case-study slugs from work.ts. */
  related: string[];
  metaDescription: string;
};

export const services: Service[] = [
  // ─── Automate ────────────────────────────────────────────────────────────
  {
    slug: "ai-automation",
    pillar: "automate",
    name: "AI automation",
    short:
      "Workflows and AI models that take the copying, sorting, replying and reporting off your team.",
    headline: "Hand the repeat work to software.",
    intro:
      "If someone on your team copies data from one place to another, reads every email to decide who handles it, or builds the same report each week, that work can usually be automated. We build it with n8n, Python and AI models, test it on your real data and hand it over with a runbook. On client workflows we have cut manual work by about 60%.",
    signs: [
      "Someone spends hours a week copying data between sheets, forms and apps",
      "Every incoming email or message has to be read and routed by hand",
      "Invoices, purchase orders or forms are typed into a sheet one by one",
      "Weekly reports are built manually from several sources",
    ],
    build: [
      {
        title: "Workflows in n8n",
        body: "Triggers, approvals and hand-offs between the apps you already use, visible on one screen.",
      },
      {
        title: "AI for messy input",
        body: "Models that read emails, PDFs, invoices or audio and turn them into structured data your systems can use.",
      },
      {
        title: "Human checkpoints",
        body: "Anything risky waits for a person to approve it. The AI drafts; your team decides.",
      },
      {
        title: "Logs and alerts",
        body: "Every run is logged, and you get an alert when something fails instead of finding out a week later.",
      },
    ],
    deliverables: [
      "Working workflows in your own n8n, cloud or self-hosted",
      "AI steps with prompts and test cases your team can read",
      "An approval screen for anything risky",
      "Run logs and failure alerts on WhatsApp or email",
      "A runbook and a handover call",
    ],
    stack: ["n8n", "Claude, OpenAI or Gemini models", "Python", "Google Workspace", "Webhooks and APIs"],
    timeline: "1 to 4 weeks, depending on how many steps and tools",
    faq: [
      {
        q: "What if the AI gets something wrong?",
        a: "It will, sometimes, so we design for it. Risky steps wait for a person to approve them, every run is logged, and we test on your real data before go-live to see how often it slips.",
      },
      {
        q: "Will I pay for n8n or AI tools as well?",
        a: "Usually a small monthly bill, paid by you directly to the provider. n8n can be self-hosted, and AI model costs depend on how much you run. We estimate both during the free audit.",
      },
      {
        q: "Can it work with the tools we already use?",
        a: "In most cases, yes: Google Workspace, Microsoft 365, Zoho, Tally exports, WhatsApp, most CRMs and anything with an API or a CSV export. If a tool has neither, we tell you during the audit.",
      },
    ],
    related: ["audio-ad-qc", "music-library-search"],
    metaDescription:
      "AI automation with n8n and AI models for repeated work: data entry, invoice reading, routing and reports. About 60% less manual work on client workflows. DHRUVIK, Mumbai.",
  },
  {
    slug: "ai-agents-chatbots",
    pillar: "automate",
    name: "AI agents and chatbots",
    short:
      "Customer chatbots on WhatsApp and your website, and agents that do multi-step work with a person in the loop.",
    headline: "An assistant that answers customers and does the steps.",
    intro:
      "Your team answers the same questions every day, and the answers are buried in PDFs, SOPs and old chats. We build chatbots and agents that search your own documents, show where each answer came from and hand over to a person when they are unsure. They can sit on your website, inside WhatsApp or in an internal tool.",
    signs: [
      "Customers ask the same questions again and again on WhatsApp and email",
      "New staff keep asking seniors where things are",
      "SOPs and policies are spread across drives, PDFs and chat groups",
      "A task needs several steps across tools, and someone does it by hand every time",
    ],
    build: [
      {
        title: "Chat on your own documents",
        body: "Answers drawn from your PDFs, sheets and pages through a RAG system, with a link to the source under every answer.",
      },
      {
        title: "Agents with limits",
        body: "Agents that look things up, fill forms or update records across tools, with clear rules on what they may do alone.",
      },
      {
        title: "Hand-off to a person",
        body: "When the bot is unsure, or the customer asks for a human, the chat moves to your team with the full history.",
      },
      {
        title: "Where your customers already are",
        body: "On your website, on WhatsApp Business or inside an internal app your staff use.",
      },
    ],
    deliverables: [
      "A chatbot or agent connected to your documents and tools",
      "An admin page to add or remove documents",
      "A test set of your real questions with expected answers",
      "Conversation logs your team can review",
      "A runbook and a handover call",
    ],
    stack: ["Claude, OpenAI or Gemini models", "Open models for local use", "pgvector", "WhatsApp Business API", "Next.js", "Python"],
    timeline: "2 to 4 weeks for a first version",
    faq: [
      {
        q: "Will it make things up?",
        a: "It can, so we limit it. The bot answers only from your documents, shows its sources, and says it doesn't know or hands over to a person when the documents don't cover the question. We test it on your real questions before launch.",
      },
      {
        q: "Can it run without sending our documents to a cloud AI?",
        a: "Yes. For sensitive data we run open models on your servers or ours. Answers can be a little less fluent than the large cloud models, so we help you choose during the audit.",
      },
    ],
    related: ["music-library-search"],
    metaDescription:
      "AI chatbots that answer from your own documents with sources, and AI agents with human hand-off, on your website, WhatsApp or internal tools. DHRUVIK, Mumbai.",
  },
  {
    slug: "whatsapp-crm-lead-systems",
    pillar: "automate",
    name: "WhatsApp and CRM lead systems",
    short:
      "Capture every lead, qualify it, follow up on WhatsApp, book the call and see it all on a dashboard.",
    headline: "Every lead captured. Every follow-up sent on time.",
    intro:
      "Most small businesses lose leads in the gap between the first message and the follow-up. We build a lead system that collects enquiries from every channel, asks the first questions on WhatsApp, books calls and reminds your team, with a dashboard that shows what converted.",
    signs: [
      "Leads come in on WhatsApp, Instagram, calls and the website, and nobody sees them all",
      "Follow-ups depend on someone remembering",
      "You can't say how many leads you got last month or where they came from",
      "Your team spends time on leads that were never going to buy",
    ],
    build: [
      {
        title: "Capture",
        body: "Forms, WhatsApp, Instagram and manual entries flow into one lead list with the source and time.",
      },
      {
        title: "Qualify",
        body: "An automated first conversation on WhatsApp asks your questions and scores the lead.",
      },
      {
        title: "Follow up and book",
        body: "Timed WhatsApp and email follow-ups, calendar booking and reminders for your team.",
      },
      {
        title: "Dashboard",
        body: "Leads by source, response times and conversions, updated live.",
      },
    ],
    deliverables: [
      "Lead capture from every channel into one list",
      "A WhatsApp qualifier flow that asks your questions",
      "Follow-up and booking automations",
      "A live dashboard of leads, response times and conversions",
      "A runbook and training for your team",
    ],
    stack: ["WhatsApp Business API", "n8n", "Postgres or your CRM", "Google Calendar", "Dashboard"],
    timeline: "3 to 6 weeks",
    faq: [
      {
        q: "Do I need the WhatsApp Business API?",
        a: "For automated replies at any volume, yes. We set it up through a Meta-approved provider in your business's name. The regular WhatsApp Business app can't be automated without breaking its terms.",
      },
      {
        q: "Will it work with my existing CRM?",
        a: "Usually. We connect to Zoho, HubSpot, LeadSquared, Google Sheets or anything with an API. If you don't have a CRM, we set up a simple one that you own.",
      },
    ],
    related: ["subscription-analytics"],
    metaDescription:
      "WhatsApp lead systems and CRM set-ups that capture, qualify and follow up on every enquiry, with booking, dashboards and a free hours-saved estimator. DHRUVIK, Mumbai.",
  },

  // ─── Build ───────────────────────────────────────────────────────────────
  {
    slug: "app-development",
    pillar: "build",
    name: "App development",
    short: "Web apps, iOS and Android apps and MVPs, from a clickable design to a launched product.",
    headline: "From an idea in a WhatsApp chat to an app people use.",
    intro:
      "We design and build web apps, iOS and Android apps and first versions of new products. You see a clickable design before any code, then a working build every week. Mobile apps are built with Expo and React Native, so one codebase covers iOS and Android. If you don't need an app store listing, a PWA (a web app that installs on the phone) ships faster. The code, the accounts and the store listings stay in your name.",
    signs: [
      "Customers book, order or check status through WhatsApp chats and phone calls",
      "You have a product idea and need a working first version to test with real users",
      "Your team runs a process on paper or in sheets that should be an app",
      "An agency built something you can't change, or don't own",
    ],
    build: [
      {
        title: "A design you can click",
        body: "Screens and flows in a clickable prototype, agreed with you before we write code.",
      },
      {
        title: "Web apps and PWAs",
        body: "Next.js apps with logins, roles, payments and an admin panel, quick to load on mobile data.",
      },
      {
        title: "iOS and Android",
        body: "Expo and React Native apps, published to the App Store and Play Store from your own developer accounts.",
      },
      {
        title: "AI where it saves time",
        body: "Search, chat, document reading or suggestions inside the app, added only where your users will use them.",
      },
    ],
    deliverables: [
      "A clickable prototype",
      "A web app, PWA or iOS/Android app",
      "An admin panel for your team",
      "Store listings set up in your accounts (for mobile apps)",
      "Source code in your GitHub, with a handover document",
    ],
    stack: ["Next.js", "React Native", "Expo", "FastAPI", "Postgres", "Supabase"],
    timeline: "About 6 weeks for an MVP",
    faq: [
      {
        q: "Do you build iOS and Android apps?",
        a: "Yes, with Expo and React Native: one codebase, both stores. For many businesses a PWA is enough, and it skips app-store review.",
      },
      {
        q: "Who owns the code?",
        a: "You do. It lives in your GitHub and your cloud accounts from the first day.",
      },
      {
        q: "What happens after launch?",
        a: "Either your team runs it with the documents we hand over, or we look after it on a care plan that covers fixes, store updates and small changes.",
      },
    ],
    related: ["campaign-site", "music-library-search"],
    metaDescription:
      "Web apps, PWAs, iOS and Android apps (Expo, React Native) and MVPs, from clickable prototype to launch, with the code in your name. DHRUVIK, Mumbai.",
  },
  {
    slug: "rag-knowledge-systems",
    pillar: "build",
    name: "RAG systems and AI knowledge search",
    short:
      "AI search and chat over your own documents, with the source shown under every answer.",
    headline: "Ask your company's documents. Get answers with sources.",
    intro:
      "RAG (retrieval-augmented generation) means the AI first finds the right passages in your own files, then answers only from them. We build RAG systems over your PDFs, SOPs, contracts, tickets and shared drives. Each one has permissions, shows its sources and is tested on your real questions. Your team gets an answer in seconds instead of waiting for the one person who knows.",
    signs: [
      "The answer exists somewhere, but nobody can find it quickly",
      "Staff ask the same senior people the same questions every week",
      "Search in your drive only works if you remember the exact file name",
      "You tried a chatbot and it made things up",
    ],
    build: [
      {
        title: "Your documents, kept in sync",
        body: "We pull in PDFs, Word files, sheets, web pages, tickets and drive folders, split them into useful passages and update the index when files change.",
      },
      {
        title: "Search that understands meaning",
        body: "Vector search plus keyword search, so it finds the right passage even when people use different words from the document.",
      },
      {
        title: "Answers with citations",
        body: "Every answer links to the passage it came from. When the documents don't cover a question, it says so instead of guessing.",
      },
      {
        title: "Access control and private hosting",
        body: "People only get answers from documents they are allowed to open. Sensitive data can stay on your servers with open models.",
      },
      {
        title: "Measured quality",
        body: "A test set of your real questions, scored before launch and again after every change, so you can see if answers get worse.",
      },
    ],
    deliverables: [
      "A search or chat app connected to your document sources",
      "Sync jobs that keep the index up to date",
      "Access rules that follow your existing permissions",
      "A test set of your questions and a quality report",
      "Usage logs, a runbook and a handover call",
    ],
    stack: [
      "Claude, OpenAI or Gemini models",
      "Open models for on-prem use",
      "Postgres + pgvector",
      "Vector + keyword search",
      "Python, FastAPI",
      "Next.js",
    ],
    // TODO(Jay): confirm the typical timeline for a first RAG version.
    timeline: "3 to 5 weeks for a first version",
    faq: [
      {
        q: "What is a RAG system?",
        a: "An AI assistant that looks up the relevant parts of your own documents before it answers, and answers only from them. Answers are more accurate than a plain chatbot, and every one can be checked against its source.",
      },
      {
        q: "Will it make things up?",
        a: "Much less than a plain chatbot, but it can, so we limit it. It answers only from your documents, shows its sources and says it doesn't know when nothing relevant is found. We test it on your real questions before launch.",
      },
      {
        q: "Can our documents stay on our servers?",
        a: "Yes. We can run the search index and an open model on your servers, so nothing goes to a cloud AI. Cloud models are used only if you opt in.",
      },
      {
        q: "How is this different from your AI chatbots service?",
        a: "This is the search and knowledge layer, usually for your own team. The chatbots service puts an assistant in front of customers on WhatsApp or your website, often on top of a RAG system like this one.",
      },
    ],
    related: ["music-library-search"],
    metaDescription:
      "RAG systems and AI knowledge search over your own documents, with citations, access control and on-prem options. Built by DHRUVIK, Mumbai.",
  },
  {
    slug: "internal-tools-dashboards",
    pillar: "build",
    name: "Internal tools and dashboards",
    short:
      "Admin panels, approval flows, reconciliation and analytics dashboards built around how your team works.",
    headline: "Replace the spreadsheet everyone is scared to touch.",
    intro:
      "When a spreadsheet becomes the system, mistakes are hard to trace and only one person knows how it works. We build internal tools with proper logins, approvals and audit logs, and dashboards that answer your questions without a manual pull. They can run in the cloud or on your own servers.",
    signs: [
      "A critical process lives in a shared spreadsheet",
      "Approvals happen over email or chat and are hard to trace",
      "Reports need someone to pull and clean data every time",
      "Data can't leave your servers, so SaaS tools are ruled out",
    ],
    build: [
      {
        title: "Approval flows",
        body: "Maker/checker steps so one person prepares and another approves, with every change logged.",
      },
      {
        title: "Reconciliation and data tools",
        body: "Imports, automatic matching and exception queues for finance and operations teams.",
      },
      {
        title: "Analytics dashboards",
        body: "Cohorts, funnels and retention, with short AI-written summaries for people who don't read charts.",
      },
      {
        title: "On-prem or cloud",
        body: "Docker deployments on your servers or ours, with nightly backups and a runbook.",
      },
    ],
    deliverables: [
      "An internal app with logins and roles",
      "Approval steps and an audit log",
      "Dashboards with AI-written summaries",
      "Deployment on your servers or cloud, with nightly backups",
      "A runbook and training for your team",
    ],
    stack: ["FastAPI", "Next.js", "React", "Postgres", "Polars", "Docker", "nginx"],
    timeline: "3 to 6 weeks for a first version",
    faq: [
      {
        q: "Can it run on our own servers?",
        a: "Yes. Our founder has shipped tools that run fully on a company's own servers in Docker behind nginx, with nightly backups, because the data could not leave the building.",
      },
      {
        q: "Why not use an off-the-shelf SaaS tool?",
        a: "Often you should, and we will say so in the audit. A custom tool makes sense when your process is unusual, the data is sensitive, or you are paying for several tools to do one job.",
      },
    ],
    related: ["finance-reconciliation", "subscription-analytics", "creative-workflow"],
    metaDescription:
      "Internal tools, approval flows, reconciliation and analytics dashboards with audit logs, on-prem or cloud. Built by DHRUVIK, Mumbai.",
  },
  {
    slug: "website-development",
    pillar: "build",
    name: "Website development",
    short: "Fast websites that explain what you do and send every enquiry straight to WhatsApp or your CRM.",
    headline: "A website that brings in enquiries, not just compliments.",
    intro:
      "We design and build websites in Next.js that load fast on Indian mobile networks, read well on a phone and connect to WhatsApp or your CRM from day one. You get the code, the hosting account and a site your team can update.",
    signs: [
      "Your current site is slow, dated or hard to update",
      "Enquiries from the site land in an inbox nobody checks",
      "You send people to Instagram because the site doesn't explain what you do",
      "You need a landing page for a campaign this month",
    ],
    build: [
      {
        title: "Design and copy",
        body: "A layout built around what your customers need to decide, with copy that says what you do in plain words.",
      },
      {
        title: "Fast by default",
        body: "Optimised images, self-hosted fonts and server rendering, so pages load quickly on 4G.",
      },
      {
        title: "Enquiries wired in",
        body: "Forms and WhatsApp buttons that send each enquiry to your lead system, with the page it came from.",
      },
      {
        title: "SEO basics done properly",
        body: "Page titles, structured data, a sitemap and social previews, set up before launch.",
      },
    ],
    deliverables: [
      "Design and copy for every page",
      "A Next.js site with a simple way to edit content",
      "Enquiry forms wired to WhatsApp or your CRM",
      "SEO set-up: titles, structured data, sitemap and social previews",
      "Hosting in your account and a handover call",
    ],
    stack: ["Next.js", "React", "Tailwind CSS", "Vercel or your own server"],
    timeline: "2 to 4 weeks for most sites",
    faq: [
      {
        q: "Can my team update the site?",
        a: "Yes. We set up a simple editor for text, images and posts, so small changes don't need a developer.",
      },
      {
        q: "Will it rank on Google?",
        a: "We set up the technical SEO properly and make the pages fast. Rankings also depend on your content and on time, so we don't promise positions.",
      },
    ],
    related: ["campaign-site"],
    metaDescription:
      "Fast Next.js websites for businesses in India and abroad, with enquiry forms wired to WhatsApp or your CRM. Built by DHRUVIK, Mumbai.",
  },

  // ─── Create ──────────────────────────────────────────────────────────────
  {
    slug: "ai-video-production",
    pillar: "create",
    name: "AI video production",
    short: "Short ads, reels, explainers and ad films made with AI tools and finished by a human editor.",
    headline: "Ads and reels in days, without a shoot schedule.",
    intro:
      "We make short ads, reels, product explainers and ad films with AI video, motion graphics and a human edit. It suits brands that need more content than a traditional shoot can supply, or want to test a few ideas before spending on one. Realistic AI shots are labelled, nobody's face or voice is used without written consent, and a person approves every frame before delivery.",
    signs: [
      "You need fresh reels and ads every week, and your team can't keep up",
      "A shoot costs too much for an idea you haven't tested yet",
      "You want to try several ad hooks before committing to one",
      "Your product is easier to show in motion than to describe",
    ],
    build: [
      {
        title: "Short ads and reels",
        body: "15 to 30 second cuts in vertical and square formats for Instagram, YouTube Shorts and Meta ads.",
      },
      {
        title: "Explainers and motion graphics",
        body: "Product and process explainers with moving type, app mockups and your brand colours.",
      },
      {
        title: "Ad films",
        body: "Longer brand pieces that mix AI footage, licensed stock and motion design, cut to a script you approve.",
      },
      {
        title: "Versions for testing",
        body: "Different hooks, lengths and aspect ratios of the same ad, so you can see which one works.",
      },
    ],
    deliverables: [
      "A script and storyboard for your approval",
      "4 to 6 finished ads, or one longer film",
      "9:16, 1:1 and 16:9 versions with captions",
      "AI-content labels where the rules require them",
      "A rights note listing the tools used and any licensed material",
    ],
    stack: ["Remotion", "Motion graphics", "Local open models", "Cloud video models (with your opt-in)", "Human edit"],
    // TODO(Jay): confirm the 5-day turnaround once the first real pack ships.
    timeline: "About 5 days for a pack of 4 to 6 ads",
    faq: [
      {
        q: "Who owns the videos?",
        // TODO(Jay): confirm the ownership wording before launch.
        a: "You do, once the project is paid for. The rights note lists every tool used and any licensed music or stock in the cut.",
      },
      {
        q: "Are the videos labelled as AI?",
        a: "Yes, wherever they show realistic AI-made people, places or voices. We follow India's IT Rules on synthetic content, ASCI's guidelines on AI in advertising and each platform's own labels.",
      },
      {
        q: "Can you use my face or voice?",
        a: "Only with your written consent, scoped to the project, and you can withdraw it. We never imitate celebrities or anyone who hasn't agreed.",
      },
    ],
    related: ["audio-ad-qc", "creative-workflow"],
    metaDescription:
      "AI video production in Mumbai: short ads, reels, explainers and ad films, labelled where required and approved frame by frame by a person. DHRUVIK.",
  },
  {
    slug: "ai-avatars-product-visuals",
    pillar: "create",
    name: "AI avatars and product visuals",
    short: "AI presenters built with written consent, and product shoots without a studio day.",
    headline: "An AI presenter for your videos, and product shots without a studio.",
    intro:
      "We build AI presenters (avatars) from a real person who has agreed in writing, usually the founder or someone on the team, so you can publish explainers and updates without filming each one. We also make product photos and short product videos from phone photos of the real product. Product visuals have to match what the customer receives: no features, colours or sizes that don't exist.",
    signs: [
      "The founder should be on camera, but has no time to film every week",
      "You need the same explainer or training video in several languages",
      "Catalogue or marketplace photos cost too much per product",
      "You want lifestyle shots of a product without booking a location",
    ],
    build: [
      {
        title: "Consented AI presenters",
        body: "An avatar and voice built from a real person's recordings, with a written consent form that says what it may be used for.",
      },
      {
        title: "One script, several languages",
        body: "The same video in English, Hindi and other languages, with the presenter's lips matched to each version.",
      },
      {
        title: "Product shoots from phone photos",
        body: "Clean packshots and lifestyle scenes built around photos of the actual product.",
      },
      {
        title: "Checked against the real product",
        body: "Every visual is compared with the actual item before delivery, so the ad shows what the customer will get.",
      },
    ],
    deliverables: [
      "A signed consent form for any person shown",
      "A presenter avatar and voice, or a set of product visuals",
      "Edited videos or images in the sizes you need",
      "AI-content labels where the rules require them",
      "A rights note and the source files",
    ],
    stack: ["Local image models", "Cloud avatar tools (with your opt-in)", "Remotion", "Human retouching"],
    // TODO(Jay): confirm these timelines once the first real projects ship.
    timeline: "About 5 days for a product shoot; 1 to 2 weeks for a presenter",
    faq: [
      {
        q: "Can you make an avatar of a celebrity or a model we like?",
        a: "No. We only build avatars of people who have agreed in writing, and we never imitate celebrities or public figures.",
      },
      {
        q: "Will the product photos look like the real product?",
        a: "They have to. We start from photos of the actual item and check every visual against it. If a shot shows a feature or colour you don't sell, it doesn't ship.",
      },
      {
        q: "Can the person withdraw consent later?",
        a: "Yes. We stop making new content with that avatar and delete the model and voice files we hold.",
      },
    ],
    related: [],
    metaDescription:
      "AI presenters and avatars built with written consent, and AI product photos and videos that match the real product. Labelled where required. DHRUVIK, Mumbai.",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

export function servicesByPillar(id: PillarId) {
  return services.filter((s) => s.pillar === id);
}
