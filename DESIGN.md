# DESIGN.md — DHRUVIK Website Design System
## Company: DHRUVIK | AI Systems & Digital Infrastructure

## Visual Theme
Premium dark-mode SaaS. Futuristic minimalism. Calm, 
intelligent, investor-ready. Calibrated to Vercel + Linear 
+ Stripe dark mode quality. NOT cyberpunk. NOT gaming. 
NOT crypto. NOT generic AI template.

## Tech Stack
- Framework: Next.js 16 (App Router)
- Styling: Tailwind CSS with custom CSS variables
- Language: TypeScript
- Animation: Framer Motion
- Icons: Lucide React (thin stroke, 20px default)
- Fonts: Geist Sans + Geist Mono (from next/font/google)

## Color Tokens (use these EXACT values — no exceptions)
--bg-base:       #080808   /* Page canvas */
--bg-surface:    #0C0C10   /* Cards, panels */
--bg-elevated:   #111118   /* Modals, nav dropdowns */
--border-subtle: rgba(255,255,255,0.06)
--border-medium: rgba(255,255,255,0.10)
--border-strong: rgba(255,255,255,0.16)
--text-primary:  #F0F0F0
--text-secondary:#8A8AA0
--text-tertiary: #555568
--accent:        #0A9EF5   /* DHRUVIK electric blue — ONLY accent */
--accent-dim:    rgba(10,158,245,0.12)
--accent-glow:   rgba(10,158,245,0.05)
--cta-text:      #000000   /* Black text on filled accent buttons */

## Typography Scale
Display (Hero H1): 72px / Bold 800 / tracking -0.04em / lh 1.05
H2 (Section): 48px / Bold 700 / tracking -0.03em / lh 1.10
H3 (Cards): 22px / SemiBold 600 / tracking -0.02em / lh 1.20
Body Large: 18px / Regular 400 / tracking 0 / lh 1.70
Body: 16px / Regular 400 / tracking 0 / lh 1.65
Label: 13px / Medium 500 / tracking 0 / lh 1.50
Eyebrow: 11px / Medium 500 / tracking 0.14em / lh 1 / UPPERCASE
Mono: Geist Mono / 11-13px / tracking 0.02em

## Spacing System
Section padding vertical: 160px (py-40 in Tailwind)
Container max-width: 1280px (mx-auto px-20)
Card padding: 40px (p-10)
Card gap in grid: 16px (gap-4)
Between eyebrow and H2: 16px
Between H2 and body: 24px
Between body and CTA: 40px

## Button System
Primary: bg-[#0A9EF5] text-black font-semibold px-7 py-3.5 
  rounded-md text-sm hover:brightness-110 hover:scale-[1.02] 
  transition-all duration-200
Ghost: border border-[rgba(10,158,245,0.35)] text-[#F0F0F0] 
  px-7 py-3.5 rounded-md text-sm hover:border-[rgba(10,158,245,0.65)] 
  hover:bg-[rgba(10,158,245,0.04)] transition-all duration-200
Active/Press: scale-[0.98]

## Card System
bg-[#0C0C10] border border-[rgba(255,255,255,0.06)] rounded-xl p-10
Hover: border-[rgba(255,255,255,0.10)] bg-[rgba(10,158,245,0.025)] 
  -translate-y-0.5 transition-all duration-250

## Animation Defaults
Page load stagger: 0.1s delay increments
Scroll reveal: translateY(24px)→0 + opacity 0→1, 0.6s ease-out
Easing: cubic-bezier(0.16, 1, 0.3, 1)
Hover transitions: 0.2s ease
Never: looping animations, bounce physics, dramatic scale jumps

## Forbidden Patterns (NEVER do these)
- Gradient-filled buttons
- Multiple accent colors
- Pure #000000 or #FFFFFF backgrounds
- Neon overload or cyberpunk aesthetics
- Hard box-shadows
- Inter, Roboto, Arial, or system fonts
- Purple, green, or orange accent colors
- Gradient text on body copy
- Excessive bold in body paragraphs
- Centered body text longer than 2 lines
