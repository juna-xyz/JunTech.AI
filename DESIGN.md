# DESIGN.md — JunTech.AI

## 1. Product and Experience

**Product:** JunTech.AI  
**Category:** Edukasi & Riset  
**Tagline:** Think Before You Click.  
**Interface language:** Bilingual (Bahasa Indonesia default + English toggle in Settings)  
**Audience:** Indonesian students, everyday internet users, and the Jun technology ecosystem learning to recognize phishing and social engineering.

JunTech.AI delivers a **Modern Cybersecurity Command Center** experience that feels like a credible SaaS security product—clean, sleek, approachable, and practical—while remaining completely friendly to non-technical users. Help users understand *why* a message is suspicious instead of frightening them with dark hacker clichés or exaggerated threat graphics.

## 2. Visual Direction

- Default to the **Command Dark** theme anchored in Deep Dark Navy (`#080F1F`), layered elevated surfaces (`#0E1930`, `#132240`), Electric Blue (`#2563EB`) interactive accents, Cyan (`#22D3EE`) technology highlights, and crisp White (`#FFFFFF`) primary ink, with sparse Green (`#34D399`) for safe mitigation and clean feedback.
- Provide a clean **Light Clarity** mode toggle in Settings for bright-room readability while maintaining WCAG AA contrast across both themes.
- Use moderate glassmorphism (`rgba(14, 25, 48, 0.72)` + `backdrop-blur-md`) with crisp 1px hairline borders and rounded cards.
- Strictly avoid hooded-hacker stock imagery, excessive neon glow, matrix code rain, heavy distracting animations, and dominant all-red alerts.
- Use one primary modern sans-serif family (`Plus Jakarta Sans` / `Inter`), reserving `JetBrains Mono` strictly for highlighted message evidence snippets, URLs, and `.apk` filenames.

## 3. Design Tokens

```css
.dark {
  --color-canvas: #080F1F;
  --color-surface: #0E1930;
  --color-surface-elevated: #132240;
  --color-surface-muted: #0B1428;
  --color-glass: rgba(14, 25, 48, 0.72);
  --color-hairline: rgba(148, 163, 184, 0.16);
  --color-hairline-strong: rgba(148, 163, 184, 0.28);
  --color-ink: #FFFFFF;
  --color-ink-secondary: #E2E8F0;
  --color-ink-muted: #94A3B8;
  --color-ink-subtle: #7B8FA9;
  --color-brand: #2563EB;
  --color-brand-hover: #3B82F6;
  --color-cyan: #22D3EE;
  --color-risk-high: #FB7185;
  --color-risk-medium: #FBBF24;
  --color-risk-low: #34D399;
}
```

Use semantic tokens across components rather than scattering raw color values. Maintain accessible text contrast, visible keyboard focus rings, and `prefers-reduced-motion` support.

## 4. Typography and Layout

- Maintain a clear sans-serif typographic hierarchy (`Plus Jakarta Sans`).
- Body copy uses plain Indonesian (or English when toggled), avoiding unexplained security jargon.
- Desktop: centered container (`max-w-6xl`), asymmetric split hero (`7/12` + `5/12`), balanced workbench columns (`5/12` + `7/12` in Analyzer, `8/12` + `4/12` in Quiz).
- Mobile (`390px` and down): single-column responsive stacking, ≥40–44px touch targets, and zero horizontal overflow.

## 5. Screen Requirements

### A. Home / Learning Dashboard (`/`)
- Asymmetric Command Center hero with tagline *"Think Before You Click."*, *"Kenali Ancamannya. Pahami Risikonya. Lindungi Dirimu."*, primary CTA **Analisis Pesan Sekarang**, secondary CTA **Mulai Kuis Interaktif**, and framed hero visual (`/assets/images/hero-juntech.jpg`).
- 3-step **Analyze → Explain → Educate** framework.
- Interactive Quick Inspection Sandbox evaluating presets and custom messages live with direct Analyzer handoff.
- Expandable 4-pattern Social Engineering Playbook with red flags, practical defenses, and one-click Analyzer testing.
- Transparent educational disclaimer explaining results are risk estimates, never absolute guarantees.

### B. Suspicious-Message Analyzer (`/analyzer`)
- Labeled multiline input (`10`–`2000` chars), 4 realistic test scenarios (including a safe baseline), privacy safety notice, and `Ctrl+Enter` shortcut.
- Four explicit UI states: Empty, Loading (scan beam + skeleton), Error, and Success.
- Qualitative risk evaluation (`RiskRadarGauge` + icon-paired `Badge`), interactive `TriggerHighlighter` (`[start, end]` span inspection), evidence indicators, psychological tactics, mitigation checklist, and clearly separated optional **Gemini AI** contextual panel with deterministic local fallback.

### C. Interactive Cyber Quiz (`/quiz`)
- One realistic Indonesian/English scenario at a time across 5 channels (`WhatsApp`, `SMS`, `Email`, `Group Chat`, `Telegram`) without threat-level spoilers prior to selection.
- Keyboard shortcuts (`1–3` and `Enter`), accessible `role="radiogroup"`, instant feedback drawer with Trap Anatomy Breakdown, `0%–100%` progress bar, final Scorecard, and Retake flow.

## 6. Accessibility, Security, and Verification

- Semantic HTML, `skip-to-content` link, `aria-current`, `aria-live="polite"`, visible keyboard focus indicators, and non-color-only risk markers.
- Pasted URLs are never fetched or opened automatically; user input is strictly treated as untrusted data.
- Server-side `/api/analyze` reads `GEMINI_API_KEY` from environment variables and never exposes secrets to browser bundles.