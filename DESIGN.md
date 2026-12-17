# DESIGN.md — JunTech.AI

## 1. Product and Experience

**Product:** JunTech.AI  
**Category:** Edukasi & Riset  
**Tagline:** Think Before You Click.  
**Interface language:** Bilingual (Bahasa Indonesia default + English toggle in Header/Settings)  
**Audience:** Indonesian students, everyday internet users, and the Jun technology ecosystem learning to recognize phishing and social engineering.

JunTech.AI delivers a calm, high-trust security & digital literacy interface modeled after disciplined SaaS products (Tailscale, Cloudflare, Stripe, 1Password)—prioritizing typographic clarity, crisp 1px structural hairlines, and readable evidence over decorative sci-fi effects.

## 2. Visual Direction (Dual-Theme System)

- **Dark Mode — Deep Slate & Sapphire + Ice Periwinkle (default):**
  - Anchored in Deep Slate (`#0B0F17`), Card Surface (`#131A26`), subtle `rgba(255, 255, 255, 0.08)` hairlines, Sapphire Blue (`#3B82F6`) primary CTAs/active navigation, Ice Periwinkle (`#93C5FD`) secondary highlights, Muted Coral (`#FB7185`) high-risk & trigger highlights, limited Mint Green (`#34D399`) safe/mitigation accents, and high-contrast `#F8FAFC` / `#9CA3AF` inks.
- **Light Mode — Swiss Editorial Light + Klein Blue:**
  - Anchored in Swiss Canvas (`#F7F8FA`), Crisp White Cards (`#FFFFFF`), `#E2E8F0` hairlines, Klein Blue (`#1D4ED8`) primary CTAs/active navigation, `#0F172A` / `#475569` inks, Warm Ochre/Amber (`#D97706` / `#92400E`) & Rose (`#BE123C` / `#9F1239`) warning/trigger highlights, and Crisp Emerald (`#059669`) safe accents.
- Users can switch instantaneously between **Deep Slate** and **Swiss Light** via the Header quick-toggle or System Settings modal, persisted to `localStorage` (`juntech_theme`).
- Strictly avoid hooded-hacker clichés, neon glow shadows, gradient-clipped headings, excessive backdrop blur, and decorative blinking/pulsing dots.

## 3. Design Tokens

```css
:root {
  --color-canvas: #F7F8FA;
  --color-surface: #FFFFFF;
  --color-hairline: #E2E8F0;
  --color-ink: #0F172A;
  --color-ink-muted: #475569;
  --color-brand: #1D4ED8;
  --color-accent: #1D4ED8;
  --color-risk-high: #BE123C;
  --color-risk-medium: #D97706;
  --color-risk-low: #059669;
}

.dark {
  --color-canvas: #0B0F17;
  --color-surface: #131A26;
  --color-hairline: rgba(255, 255, 255, 0.08);
  --color-ink: #F8FAFC;
  --color-ink-muted: #9CA3AF;
  --color-brand: #3B82F6;
  --color-accent: #93C5FD;
  --color-risk-high: #FB7185;
  --color-risk-medium: #FBBF24;
  --color-risk-low: #34D399;
}
```

Use semantic tokens across components rather than scattering raw color values. Maintain accessible text contrast (WCAG AA+), visible keyboard focus rings, and `prefers-reduced-motion` support.

## 4. Typography and Layout

- Use Bricolage Grotesque for H1 and H2, and Hanken Grotesk for body copy, controls, and smaller headings. Both variable fonts are hosted locally.
- Reserve the monospace stack for highlighted trigger tokens, URLs, and `.apk` filenames.
- Body copy uses plain Indonesian (or English when toggled), avoiding unexplained security jargon.
- Desktop uses a centered `max-w-7xl` container. The dashboard hero uses a 7:5 split, the Analyzer and QRIS workbenches use a 5:7 split, and the Quiz gives the scenario 2.2 times the width of the progress sidebar.
- Mobile (`390px` and down): single-column responsive stacking, ≥40–44px touch targets, quick theme/language controls, and zero horizontal overflow.

## 5. Screen Requirements

### A. Home / Learning Dashboard (`/`)
- The hero opens with *"Pesan ini mencurigakan?"* or *"Is this message suspicious?"* and a message field with examples. The photo carries the *"Think Before You Click."* caption until valid input shows a live evidence preview. The main action sends the message to the Analyzer.
- The QRIS Inspector has a dedicated entry point directly below the hero.
- 3-step **Analyze → Explain → Educate** framework.
- Expandable 4-pattern Social Engineering Playbook with red flags, practical defenses, and one-click Analyzer testing.
- A Quiz entry point follows the playbook.
- Transparent educational disclaimer explaining results are risk estimates, never absolute guarantees.

### B. Suspicious-Message Analyzer (`/analyzer`)
- Labeled multiline input (`10`–`2000` chars), 4 realistic test scenarios (including a safe baseline), privacy safety notice, and `Ctrl+Enter` shortcut.
- Four explicit UI states: Empty, Loading (clean calm skeleton), Error, and Success.
- Qualitative risk evaluation (`RiskRadarGauge` + icon-paired `Badge`), high-contrast interactive `TriggerHighlighter` (`[start, end]` span inspection), evidence indicators, psychological tactics, mitigation checklist, and clearly separated optional **Gemini AI** contextual panel with deterministic local fallback.

### C. Interactive Cyber Quiz (`/quiz`)
- One realistic Indonesian/English scenario at a time across 5 channels (`WhatsApp`, `SMS`, `Email`, `Group Chat`, `Telegram`) without threat-level spoilers prior to selection.
- Keyboard shortcuts (`1–3` and `Enter`), accessible `role="radiogroup"`, instant feedback drawer with Trap Anatomy Breakdown, solid `bg-brand` `0%–100%` progress bar, final Scorecard, and Retake flow.

### D. QRIS Inspector (`/qris`)
- Inspect a QR code on-device through image upload, camera scan, pasted text, or a fictional example.
- Show the QRIS merchant details, checksum result, and optional merchant-name comparison. For links and other QR payloads, display inspection findings without opening the destination.

## 6. Accessibility, Security, and Verification

- Semantic HTML, `skip-to-content` link, `aria-current`, `aria-live="polite"`, visible keyboard focus indicators, and non-color-only risk markers.
- Pasted URLs are never fetched or opened automatically; user input is strictly treated as untrusted data.
- Server-side `/api/analyze` reads `GEMINI_API_KEY` from environment variables and never exposes secrets to browser bundles.
