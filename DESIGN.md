# DESIGN.md — JunTech.AI

## 1. Product and Experience

**Product:** JunTech.AI  
**Category:** Edukasi & Riset  
**Tagline:** Think Before You Click.  
**Interface language:** Bilingual (Bahasa Indonesia default + English toggle in Header/Settings)  
**Audience:** Indonesian students, everyday internet users, and the Jun technology ecosystem learning to recognize phishing and social engineering.

JunTech.AI delivers a calm, high-trust security & digital literacy interface modeled after disciplined SaaS products (Tailscale, Cloudflare, Stripe, 1Password)—prioritizing typographic clarity, crisp 1px structural hairlines, and readable evidence over decorative sci-fi effects.

## 2. Visual Direction (Dual-Theme System)

Modern industrial and editorial: warm architectural paper in light mode, industrial slate in dark mode, one Glacier accent hue shared by both, thin hairlines, and flat surfaces.

- **Dark Mode — Slate & Glacier (default):**
  - Slate canvas (`#101820`), card surface (`#1B2732`), `rgba(234, 240, 244, 0.10)` hairlines, `#EAF0F4` / `#9BAAB8` inks, and light Glacier (`#79C7E3`) for actions. Text on a Glacier button is always `#101820`; white on it reaches only 1.89:1.
- **Light Mode — Ink & Glacier:**
  - Paper canvas (`#F5F5F2`), white cards (`#FFFFFF`), `#DDDFDA` hairlines, `#171A21` / `#505662` inks, and deep Glacier (`#17627C`) for actions with white button text.
- **Risk colors:** Brick for high, Ochre for medium, and Leaf for low or safe. Leaf sits about 60° away from Glacier so "safe" never reads as the brand color. Use the `-ink` token of each risk color for text; the base token is for icons, dots, and borders.
- Users can switch between **Slate & Glacier** and **Ink & Glacier** via the Header quick-toggle or System Settings modal, persisted to `localStorage` (`juntech_theme`). The canvas and body text fade for 180ms, and reduced motion turns that off.
- Strictly avoid hooded-hacker clichés, neon glow shadows, gradient-clipped headings, excessive backdrop blur, and decorative blinking/pulsing dots.

### Signature Elements

- **Engraved background (`EngravedBackground`):** guilloche lines in the upper right, the pattern that proves a banknote or certificate is genuine, and a thin wireframe globe with a few links between cities in the lower left. Home, Blueprint, CySec, and Network each have their own engraving and their own side of the globe. Both change once when the area changes and stand still otherwise. Where globe lines cross, the upper one replaces the lower one, so no spot is stronger than a single line. Text placed directly on the canvas uses `ink-muted` or stronger, which keeps at least 4.5:1 even on top of a line.
- **Terminal backdrop (`TerminalBackdrop`):** short, faint sessions in the two corners the engraving leaves empty, different for each area. It is static CSS text, never a canvas or an animation. Text never passes over the top corner. It can pass over the bottom one below 1440px, where 0.16 is the highest opacity that still keeps 4.5:1. Commands must be real and must not open a suspicious link.
- **Network globe (`BrandMark`):** half globe, half network of nodes and links. `BrandMark.tsx` and `public/assets/images/juntech-globe.svg` hold the same shapes, and `tests/brand.test.ts` checks that. The PNG icons are the same SVG without rounded corners.
- **Settings faders (`SettingsFaders`):** the three knobs in the header button show the real language, theme, and motion settings. The options in the settings panel sit on the same side as the knobs, so keep that order when adding one.

### Selective Accent Discipline

- **Glacier is for:** primary buttons (`cta`), active navigation and tabs, focus rings, interactive links, selected options, and live indicators such as the QRIS scan line, the loading spinner, and the quiz progress bar.
- **Keep neutral (`ink`, `ink-muted`, `surface`):** passive icons, step and section numbers, labels, informational boxes, and card backgrounds.
- The hero `<h1>` uses a single ink color. The header logo is the outline network globe in `text-ink` with no filled box, and `.AI` in the wordmark uses `text-ink-muted`.
- Text on `--color-cta` always uses `text-cta-ink`, never `text-white`.

## 3. Design Tokens

The full set lives in `src/index.css`. The palettes in `src/services/analyzer/warningCardCanvas.ts` repeat these values because a canvas cannot read CSS variables, so change both together.

```css
:root {
  --color-canvas: #F5F5F2;
  --color-surface: #FFFFFF;
  --color-hairline: #DDDFDA;
  --color-ink: #171A21;
  --color-ink-muted: #505662;
  --color-accent: #17627C;
  --color-cta: #17627C;
  --color-cta-ink: #FFFFFF;
  --color-risk-high: #A93226;
  --color-risk-medium: #A66310;
  --color-risk-low: #2E6E40;
}

.dark {
  --color-canvas: #101820;
  --color-surface: #1B2732;
  --color-hairline: rgba(234, 240, 244, 0.10);
  --color-ink: #EAF0F4;
  --color-ink-muted: #9BAAB8;
  --color-accent: #79C7E3;
  --color-cta: #79C7E3;
  --color-cta-ink: #101820;
  --color-risk-high: #E58074;
  --color-risk-medium: #E0AE52;
  --color-risk-low: #78BD86;
}
```

Use semantic tokens across components rather than scattering raw color values. Maintain accessible text contrast (WCAG AA+), visible keyboard focus rings, and `prefers-reduced-motion` support.

## 4. Typography and Layout

- Use Bricolage Grotesque for H1 and H2, and Hanken Grotesk for body copy, controls, and smaller headings. Both variable fonts are hosted locally.
- Reserve the monospace stack for highlighted trigger tokens, URLs, `.apk` filenames, code and terminals, and the one command line above the Home heading. Screen readers get a plain sentence instead of that command.
- Body copy uses plain Indonesian (or English when toggled), avoiding unexplained security jargon.
- Desktop uses a centered `max-w-7xl` container. The dashboard hero uses a 7:5 split, the Analyzer and QRIS workbenches use a 5:7 split, and the Quiz gives the scenario 2.2 times the width of the progress sidebar.
- Mobile (`390px` and down): single-column responsive stacking, touch targets of at least 44px, quick theme/language controls, and zero horizontal overflow. Highlighted words inside a message are the one exception, because they follow the line height of their sentence.
- Text is never smaller than 12px, except inside illustrations: the miniature previews in Blueprint, and the addresses under the network map, which use 11px on phones so they do not touch. Text fields stay at 16px on touch screens so iOS does not zoom in.
- Headings fall back to the system font, not to Hanken Grotesk. Hanken often arrives first, and headings would then change shape twice.

## 5. Screen Requirements

### A. Home (`/`)
- A centered hero holds one command line, the main heading, and three pills to Blueprint, CySec, and Network.
- The news ticker runs between the hero and the panels. A pause and resume button is always visible at its right end, and tapping a tip does the same on touch screens. A mouse or keyboard focus only holds it for a moment. It rests while it is out of view, and with reduced motion it becomes a still row that scrolls sideways.
- Three panels let visitors try Blueprint, CySec, and Network before opening them.

### B. CySec Overview (`/cysec`)
- The hero opens with *"Pesan ini mencurigakan?"* or *"Is this message suspicious?"* and a message field with examples. The photo carries the *"Think Before You Click."* caption until valid input shows a live evidence preview. The main action sends the message to the Analyzer.
- The QRIS Inspector has a dedicated entry point directly below the hero.
- 3-step **Analyze → Explain → Educate** framework.
- Expandable 4-pattern Social Engineering Playbook with red flags, practical defenses, and one-click Analyzer testing.
- A Quiz entry point follows the playbook.
- Transparent educational disclaimer explaining results are risk estimates, never absolute guarantees.

### C. Suspicious-Message Analyzer (`/cysec/analyzer`)
- Labeled multiline input (up to `10000` chars), 4 realistic test scenarios (including a safe baseline), privacy safety notice, and `Ctrl+Enter` shortcut.
- Four explicit UI states: Empty, Loading (clean calm skeleton), Error, and Success.
- Qualitative risk evaluation (`RiskRadarGauge` + icon-paired `Badge`), high-contrast interactive `TriggerHighlighter` (`[start, end]` span inspection), evidence indicators, psychological tactics, mitigation checklist, and clearly separated optional **Gemini AI** contextual panel with deterministic local fallback.

### D. Interactive Cyber Quiz (`/cysec/quiz`)
- One realistic Indonesian/English scenario at a time across 5 channels (`WhatsApp`, `SMS`, `Email`, `Group Chat`, `Telegram`) without threat-level spoilers prior to selection.
- Keyboard shortcuts (`1–3` and `Enter`), accessible `role="radiogroup"`, instant feedback drawer with Trap Anatomy Breakdown, solid `bg-brand` `0%–100%` progress bar, final Scorecard, and Retake flow.

### E. QRIS Inspector (`/cysec/qris`)
- Inspect a QR code on-device through image upload, camera scan, pasted text, or a fictional example.
- Show the QRIS merchant details, checksum result, and optional merchant-name comparison. For links and other QR payloads, display inspection findings without opening the destination.

## 6. Accessibility, Security, and Verification

- Semantic HTML, `skip-to-content` link, `aria-current`, `aria-live="polite"`, visible keyboard focus indicators, and non-color-only risk markers.
- Pasted URLs are never fetched or opened automatically; user input is strictly treated as untrusted data.
- Server-side `/api/analyze` reads `GEMINI_API_KEY` from environment variables and never exposes secrets to browser bundles.
