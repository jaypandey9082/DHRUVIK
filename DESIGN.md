# DHRUVIK design system

Clean, premium and warm. It matches the founder's LinkedIn banner: a cream grid background, charcoal type, one orange accent and dark terminal cards with mac traffic-light dots. The home page story flips to a dark charcoal "stage" while the 3D scene tells how a lead system works, then flips back.

## Stack

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 (tokens in `src/app/globals.css` via `@theme`; `tailwind.config.ts` is not used by Tailwind 4).
- GSAP 3.15 + `@gsap/react` for text reveals and ScrollTrigger; Lenis for smooth scroll on desktop.
- three / @react-three/fiber / drei for the 3D layer (`src/components/three`).
- zod for client-side form validation. lucide-react icons.

## Colour tokens

| Token | Value | Use |
|---|---|---|
| `--cream` | `#F8F7F3` | Page background |
| `--cream-2` | `#F1EFE8` | Secondary surfaces, inputs groups |
| `--grid` | `#E7E5DE` | 32px background grid lines |
| `--ink` | `#141414` | Headlines, primary buttons |
| `--ink-2` | `#3A3A3A` | Body text on cream |
| `--muted` | `#6B6862` | Secondary text (AA on cream) |
| `--muted-2` | `#8A8780` | Decorative text only (not for body copy) |
| `--line` | `rgba(20,20,20,0.08)` | 1px borders |
| `--orange` | `#FF7A45` | Accent: dots, lines, key words, the data thread |
| `--orange-deep` | `#E8572A` | Orange text on cream (contrast), errors |
| `--highlight` | `#FFD43B` | Marker highlight on key numbers only |
| `--stage` | `#16161A` | Dark stage background, terminal cards |
| `--stage-2` | `#26262C` | Raised surfaces on the stage |
| `--term-green` | `#4ADE80` | Terminal prompts, WhatsApp dot, ticks on dark |
| `--on-stage` | `#F3F1EC` | Text on dark |
| `--on-stage-muted` | `#9A978F` | Secondary text on dark |

Every token is also a Tailwind colour (`bg-cream`, `text-ink`, `bg-stage`, ...).

### Semantic tokens and the stage flip

Components use semantic utilities that follow the page theme: `bg-bg`, `text-fg`, `text-fg-2`, `text-fg-muted`, `bg-surface`, `bg-surface-2`, `border-border`, `text-accent-text`. On cream they map to the light palette. When `<html>` has `.is-stage`, they map to the dark palette.

`StageTheme` (`src/components/providers/StageTheme.tsx`) adds `.is-stage` while any of the `capture`, `flow`, `dive` or `operate` sections crosses the middle of the viewport, and sets `html[data-active-beat]`. Text elements and anything with `.theme-fade` fade between palettes over 0.5s. Stage text panels use fixed `on-stage` colours so they read correctly before and after the flip.

Orange is an accent: small dots, 1px lines, one or two key words, the data thread in 3D. Never large fills.

## Type

- **Geist Sans** for UI and body (`font-sans`).
- **Geist Mono** for labels, eyebrows, stack chips and terminal text (`font-mono`).
- **Instrument Serif italic** for one or two accent words in a headline (`.accent-serif`, usually with `text-accent-text`).
- H1: `clamp(2.75rem, 7vw, 6rem)`, weight 600, tracking around `-0.045em`, leading ~1.
- H2: `clamp(2rem, 4.2vw, 3.4rem)`, tracking `-0.035em`.
- Body 16–18px, leading relaxed, max ~60ch.
- Eyebrow: mono, 12px, uppercase, `0.14em` tracking, with an orange dot.

All fonts load through `next/font/google`, so they are self-hosted and no request goes to Google at runtime.

## Surfaces and components (`src/components/ui`)

- **Background**: fixed 32px square grid (`.page-grid`), masked so it fades at the edges.
- **Card**: `bg-surface`, 1px `border-border`, radius 18px (`--radius-card`), soft shadow `--shadow-card`.
- **TerminalCard**: dark stage card with red/yellow/green dots and a mono title. Used for facts, the audit summary and the 404.
- **Pill**: `filled` (ink with an orange ✦, as on the banner), `outline`, `mono` (stack chips). `Eyebrow` for section labels.
- **ButtonLink**: pill radius. `primary` ink on cream; `secondary` outlined; `whatsapp` ink with a pulsing green dot; `ghost`. `arrow` adds a trailing arrow; `external` opens a new tab with an outbound arrow and screen-reader text.
- **Marker** (`.marker`): yellow highlighter under key numbers only. On the stage it turns into yellow text.
- **Logo**: temporary mark (charcoal rounded square with an orange dot + "DHRUVIK", 0.08em tracking). Replace the internals only; keep `variant="full" | "mark"`.

## Motion

- `RevealText` (`src/components/ui/RevealText.tsx`): GSAP SplitText with `mask: "lines"` and `autoSplit: true`. Lines rise from below their mask (1s, `expo.out`, 0.09s stagger). Hero headings play on mount; others play at `top 88%`. Under `prefers-reduced-motion` the text is never split. A tiny inline script adds `html.js` so text can hide until split, with a 2.5s CSS failsafe.
- `SmoothScroll`: Lenis only for fine pointers and when motion is allowed, driven by the GSAP ticker and calling `ScrollTrigger.update`. Loaded lazily, so touch devices never download it.
- No custom cursor, no looping marquees. Hover motion is small (2px lifts, arrow nudges).
- `prefers-reduced-motion: reduce` turns off transitions and animations site-wide.

## Home page story (integration contract)

Order: Hero (`data-beat="hero"`) → proof strip → `capture` → `flow` → cream interlude with `WhatsAppDemo` (`FlowDemo`, `data-tone="light"`, opaque cream so it ignores the flip) → `dive` (3 case panels) → `operate` → Services → `#build-your-system` (`SystemConfigurator`, `data-scene="configurator"`) → case studies → process → founder line → engagements → audit CTA → FAQ → `close` (`data-beat="close"`) → footer.

- `<SceneRoot />` from `@/components/three` renders once at the top of the home page; it owns its fixed full-viewport layer.
- `<HeroFragments />` sits in an absolutely positioned layer behind the hero headline and acts as the preloader.
- `<TerminalHero />` fills the hero's right column.
- Lenis is exposed as `window.__lenis` for code that needs to scroll programmatically.
- `/audit?sys=<code>` shows the configurator system (`AuditSystemSummary`) and the enquiry message includes the share link.
- Stage sections are transparent, at least 110vh tall, with `data-scene-align="right"`; the text panel (`.stage-panel`, blurred charcoal glass) sits left on desktop and at the bottom on mobile.

## Accessibility

- Landmarks: header, `main#main`, footer; a "Skip to content" link is the first focusable element.
- Focus: 2px orange outline with 3px offset on every focusable element.
- Contrast: body text uses `--ink-2`/`--muted` on cream and `--on-stage`/`--on-stage-muted` on charcoal (AA). Orange text on cream uses `--orange-deep`.
- Forms: visible labels, error summary with links, `aria-invalid` and `aria-describedby` on fields.
- Everything works with motion off and without the 3D layer.

## Writing

Plain, specific and confident, friendly to Indian-English readers. Real numbers only (5+ client systems, ~60% less manual work, 8+ internal products, 15+ checks, ~96% lighter thumbnails). No "elevate", "seamless", "unlock", "cutting-edge", "in today's fast-paced world", no "not just X but Y". Media-company work stays anonymised: no company, brand or server names. All copy lives in `src/content/*.ts`.
