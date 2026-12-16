# dhruvik.co.in

Website for DHRUVIK, a Mumbai studio that builds AI automation, WhatsApp lead systems, internal tools and websites.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

## Where things live

| Path | What |
|---|---|
| `src/app/` | Routes: `/`, `/work`, `/work/[slug]`, `/services`, `/services/[slug]`, `/audit`, `/about`, `/contact`, `/privacy`, 404, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx` |
| `src/content/site.ts` | All site copy and contact details |
| `src/content/services.ts` | The four services (one page each) |
| `src/content/work.ts` | Anonymised case studies (one page each) |
| `src/components/sections/` | Page sections, header, footer, contact form |
| `src/components/ui/` | Design-system pieces: Button, Card, Pill, TerminalCard, RevealText, Logo |
| `src/components/providers/` | Lenis smooth scroll, cream/charcoal stage flip |
| `src/components/three/` | 3D scene and hero fragments |
| `src/components/interactive/` | Terminal hero, WhatsApp demo, system configurator |
| `DESIGN.md` | Design tokens, components, motion and the home-page integration contract |

## Editing copy

Change text in `src/content/*.ts`; pages read from there. Search the repo for `TODO(Jay)` for facts that still need confirming (business email, prices, some project stacks).

## Privacy

The contact and audit forms do not send data anywhere. They open WhatsApp (`wa.me`) or the visitor's email app with a pre-filled message. There are no analytics or tracking cookies; fonts are self-hosted by `next/font`. If you add analytics, a CRM form or a newsletter tool, update `/privacy` first.
