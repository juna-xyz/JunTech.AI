# Architecture Decision Record (ADR) — JunTech.AI v2 Expansion

**Project Slug:** `juntech-ai`  
**Date:** 2026-12-16  
**Status:** Certified & Ready for Execution (Pending User Approval to Start Wave 1)  
**Target Branch:** `dev` (Vercel Preview first before promoting to `main`)

---

## 1. Context & Requirements Summary

**JunTech.AI** (*Think Before You Click*) has evolved from a student OsJur project into a live dual-theme (**Deep Slate** & **Swiss Light**) cybersecurity literacy and suspicious-message analysis web application on Vercel (`https://juntech-ai.vercel.app`) as part of the **JunSpace** ecosystem.

### Codebase Audit Baseline (Current v1 State)
- **Strengths:** Clean React 18 + strict TypeScript + Vite + Tailwind CSS dual-theme UI, bilingual (`ID`/`EN`), deterministic local `heuristicEngine.ts` with exact UTF-16 `TriggerHighlighter` span mapping, and secure server-side Gemini proxy (`api/analyze.ts` + `server/geminiProxyHandler.ts`) with `GEMINI_API_KEY` isolated on Vercel.
- **Identified Gaps:**
  1. Text-only input creates friction for everyday Indonesian users who receive WhatsApp/SMS screenshots or shortened/lookalike links.
  2. No one-tap sharing flow to warn family/WhatsApp groups after inspecting a scam.
  3. Static 5-scenario quiz (`quizData.ts`) and ephemeral session state (no local scan history or saved best score).
  4. No server-side IP rate limiter on `/api/analyze` (only client-side 429 cooldown + 16KB body cap).
  5. Minor documentation drift (`README.md` still references legacy `#080F1F` / `#22D3EE` tokens) and no automated `test` script in `package.json`.

### Certified Product Direction (Post-Interview)
- **Primary Persona:** Everyday Indonesian users & families (fast 5-second scam check + easy WhatsApp/family sharing).
- **Core Rule:** Zero login, privacy-first, never claim 100% detection certainty, never auto-fetch or visit user-pasted URLs, and never store uploaded screenshots or personal messages on a server.

---

## 2. ADR Comparison Table (Before vs. After Grilling)

| Architectural Pillar | Before (v1 Current) | After Grilling (v2 Certified) | Rationale |
| :--- | :--- | :--- | :--- |
| **Product Positioning** | General awareness MVP for students & demo pitch | Everyday anti-scam utility for Indonesian public & families (JunSpace ecosystem) | Maximizes real-world daily utility and organic word-of-mouth in family/campus chats |
| **Input Modalities** | Text paste only (10–2000 chars) | **Text + Screenshot Chat Scan + URL/Link Deep Inspector** (zero URL fetching) | Covers ~95% of real Indonesian scam vectors (WA `.APK` invites, fake bank links, courier screenshots) |
| **Screenshot Pipeline & Privacy (UU PDP)** | None | **Hybrid Privacy-First:** Client-side compression + explicit consent → ephemeral `/api/scan-image` (Gemini Vision in memory, zero storage) → extracted text fed into local Heuristic Engine | Preserves deterministic `TriggerHighlighter` transparency, avoids heavy 15MB client OCR bundles, and respects UU PDP data minimization |
| **Shareability & Viral Loop** | None | **Dual Share 100% Client-Side:** Copy WhatsApp-formatted warning text + Download PNG Warning Card (Canvas/SVG) | Zero server storage/DB risk while enabling instant family-group alerts |
| **Storage & Retention** | Ephemeral React state (`sessionStorage` AI cache only) | **Zero-Login Local-First (`localStorage`):** Local Scan History (max 10, 1-click delete) + 10–12 Indonesian scam quiz bank (randomized 5/session + best score) | Zero onboarding friction with genuine replayability and repeat utility |
| **API Security & Resilience** | 16KB payload cap + client 429 cooldown | **Layered Zero-Cost Guardrails:** Client image compression (`<=2MB`), server magic-byte validation (PNG/JPEG/WebP), sliding-window IP rate limiter, and 100% local graceful fallback | Protects Gemini quota from spam/viral spikes without requiring paid Redis add-ons upfront |
| **Distribution & Quality** | Web SPA only, manual verification script, outdated `README.md` palette | **2-Wave Release**, PWA manifest (*Add to Home Screen*), automated `test` suite (`node --test` / Vitest), updated `README.md`, and subtle **JunSpace** footer badge | Native-like mobile access for Android families + regression safety for future contributors |

---

## 3. Detailed Technical Decisions

### 3.1. URL & Link Deep Inspector (100% Local, Zero Network Fetch)
- Dedicated client-side module (`src/services/analyzer/urlInspector.ts`) integrated into `/analyzer` (both automatic on URLs inside pasted messages and via a dedicated URL inspection tab/mode).
- **Checks performed locally without ever visiting the URL:**
  - Punycode / IDN homograph detection (`xn--...` or mixed Unicode scripts).
  - Typosquatting & brand-lookalike distance checks against major Indonesian banks, e-wallets, logistics, and government domains (`bca.co.id`, `bri.co.id`, `bankmandiri.co.id`, `bni.co.id`, `dana.id`, `ovo.id`, `gopay.co.id`, `jne.co.id`, `jet.co.id`, `posindonesia.co.id`, `pajak.go.id`, `bpjs-kesehatan.go.id`).
  - Risky TLD flags (`.xyz`, `.top`, `.site`, `.click`, `.icu`, `.vip`, `.buzz`, `.cfd`, `.tk`, `.ml`).
  - URL shortener transparency warning (`bit.ly`, `tinyurl.com`, `s.id`, `cutt.ly`, `rb.gy`, `t.co`) — warns users that destination is hidden without expanding via server fetch.
  - Raw IP address URLs, excessive subdomains (`bca.co.id.verify-login.xyz`), insecure `http://`, and direct `.apk` / `.exe` / `.zip` download paths.

### 3.2. Hybrid Privacy-First Screenshot Scan (`/api/scan-image`)
- **Client-side (`src/services/analyzer/imagePreprocessor.ts`):**
  - Supports file picker, drag-and-drop, and `Ctrl+V` clipboard paste.
  - Resizes/compresses image on `<canvas>` (max dimension `1600px`, JPEG/WebP quality `0.82`, hard cap `<= 2MB` base64 payload).
  - Explicit privacy notice reminding users to crop/hide sensitive personal data (OTP, PIN, KTP) before scanning.
- **Server-side (`api/scan-image.ts` + `server/geminiVisionHandler.ts`):**
  - Native Vercel Web Fetch handler (`POST` only).
  - Strict magic-byte validation (`PNG`, `JPEG`, `WebP`) and payload byte limit (`<= 3MB` JSON body).
  - Calls Gemini Vision (`gemini-2.5-flash`) with `systemInstruction` treating the image strictly as untrusted data to transcribe chat text, sender header, visible links, and UI cues (e.g., `.apk` attachment card) into structured JSON—never stored on disk or logs.
- **Deterministic Handoff:** Extracted text is populated into the Analyzer and immediately evaluated by `analyzeMessageLocally()` so users still get **Trigger Word Highlighting**, `RiskRadarGauge`, indicators, and mitigation steps even if the subsequent AI explanation step is skipped.

### 3.3. Dual Share (WhatsApp Text + PNG Warning Card)
- **WhatsApp Text Formatter:** Copies a concise, redacted summary containing Risk Level, detected tactic(s), key red flags, 2–3 safe actions, and a subtle `JunTech.AI` reference (omitting raw personal names/phone numbers).
- **Client-Side PNG Card Generator (`src/services/analyzer/warningCardCanvas.ts`):**
  - Renders a crisp `1080×1080` (or `1080×1350`) editorial warning card in **Deep Slate** or **Swiss Light** using HTML5 Canvas API (zero external image library needed).
  - Includes Risk Badge, Scam Tactic Summary, Top 3 Red Flags, *"Think Before You Click — JunTech.AI"*, and qualitative disclaimer (*estimasi risiko berbasis indikator, bukan jaminan mutlak*).

### 3.4. Local-First Retention & Expanded Indonesian Quiz Bank
- **Local Scan History (`localStorage` key `juntech_scan_history`):**
  - Stores up to 10 recent entries (preview snippet, risk level, indicator count, timestamp) with 1-click individual delete, "Clear All", and an optional privacy toggle in Settings.
- **Expanded Quiz Bank (10–12 Scenarios, Bilingual ID/EN):**
  - Adds modern Indonesian threats: *Undangan Nikah `.APK`*, *QRIS Palsu / Stiker Timpa*, *Lowongan Kerja Fiktif (Biaya Admin)*, *Pinjol Ilegal & Ancaman Sebar Data*, *Akun WA Keluarga Dibajak (Pinjam Uang)*, *Investasi / Titip Dana Cepat*, and *Deepfake / Voice Note Tiruan*.
  - Draws 5 randomized scenarios per session (`5/session`) with option to play another fresh set, saving best score & total sessions completed in `localStorage` (`juntech_quiz_stats`).

### 3.5. API Guardrails, PWA & Engineering Hygiene
- **Serverless Rate Limiter (`server/rateLimiter.ts`):** Lightweight in-memory sliding-window limiter per client IP (`x-forwarded-for`) for `/api/analyze` (e.g., 12 req/min) and `/api/scan-image` (e.g., 6 req/min) returning standard `429` + `Retry-After`, with clean upgrade path to Vercel WAF / Upstash Redis if traffic scales.
- **PWA Installability:** Add `public/manifest.webmanifest` + app icons derived from `juntech-shield.svg` + lightweight service worker caching static shell assets so Heuristic Engine, URL Inspector, and Quiz remain usable offline.
- **Automated Tests & Docs:** Add `npm test` / `pnpm test` script covering `heuristicEngine.ts`, `urlInspector.ts`, `geminiProxyHandler.ts`, and `rateLimiter.ts`; update `README.md` to reflect **Deep Slate & Swiss Light** tokens and v2 features; add subtle *"Bagian dari ekosistem JunSpace"* badge in Footer.

---

## 4. System Architecture Diagram

```mermaid
flowchart TD
    User["User (Mobile / Desktop Browser)"] -->|"1. Paste Text / URL"| LocalEngine["Local Deterministic Engine<br/>(heuristicEngine + urlInspector)"]
    User -->|"2. Upload / Paste Screenshot<br/>(Compressed <=2MB + Consent)"| VisionAPI["Vercel Function: /api/scan-image<br/>(Magic Bytes + Rate Limit + Ephemeral)"]
    VisionAPI -->|"OCR + Visual Cues JSON"| LocalEngine
    LocalEngine -->|"Trigger Spans + Risk Level + Tactics"| UI["Evidence Report UI<br/>(RiskRadarGauge + TriggerHighlighter)"]
    UI -->|"Optional Consent (Sanitized Findings Only)"| AnalyzeAPI["Vercel Function: /api/analyze<br/>(Rate Limit + 16KB Cap)"]
    AnalyzeAPI -->|"Gemini 2.5 Flash JSON"| UI
    AnalyzeAPI -.->|"429 / 503 Outage"| Fallback["Local Deterministic Fallback"]
    UI -->|"100% Client-Side"| Share["Dual Share<br/>(WhatsApp Text + PNG Warning Card)"]
    UI -->|"Zero-Login Opt-In"| LocalStore["localStorage<br/>(History <=10 + Quiz Best Score)"]
```

---

## 5. Phased Implementation Roadmap (2 Waves on `dev`)

### Wave 1 — High-Impact Utility, Shareability & Engineering Hygiene
1. **URL/Link Deep Inspector** (`src/services/analyzer/urlInspector.ts` + UI card inside Analyzer).
2. **Dual Share (WhatsApp Warning Text + Client-Side PNG Warning Card)** inside `EvidenceReportView`.
3. **Local Scan History** (`localStorage`, max 10, 1-click delete & Settings toggle).
4. **Server-Side Rate Limiter** (`server/rateLimiter.ts`) wired into `api/analyze.ts`.
5. **Automated Test Suite** (`pnpm test`) + **Sync `README.md`** to Deep Slate & Swiss Light tokens + **JunSpace** footer badge.
6. Verify build, tests, and Browser QA on Vercel Preview (`dev`).

### Wave 2 — AI Vision Screenshot Scan, Expanded Quiz & PWA
1. **Screenshot Chat Scan** (`imagePreprocessor.ts` + `api/scan-image.ts` + `server/geminiVisionHandler.ts` + Analyzer image upload/paste UX).
2. **Expanded Indonesian Scam Quiz Bank (10–12 scenarios, ID/EN)** with randomized 5-question sessions and `localStorage` best-score tracking.
3. **PWA Support** (`manifest.webmanifest` + installable icons + offline shell caching for local heuristic/URL/quiz tools).
4. Verify build, tests, live `/api/scan-image`, and Browser QA (Desktop & Mobile × Dark & Light) on Vercel Preview (`dev`), then promote to `main` upon user approval.
