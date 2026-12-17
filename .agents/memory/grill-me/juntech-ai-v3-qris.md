# Architecture Decision Record (ADR) — JunTech.AI v3 (QRIS & QR Safe Inspector)

**Project Slug:** `juntech-ai`  
**Topic Slug:** `juntech-ai-v3-qris`  
**Date:** 2026-12-17  
**Status:** Implemented & Verified on `dev` (Ready for Preview Review)
**Target Branch:** `dev` (Vercel Preview verification before promoting to `main`)

---

## 1. Context & Codebase Audit Summary

**JunTech.AI v2** is live in production at `https://juntech-ai.vercel.app` (`main` commit `db9518c`) with Dual-Theme (**Deep Slate** & **Swiss Light**), Bilingual (`ID`/`EN`), Heuristic Message Analyzer, Offline URL Deep Inspector, Ephemeral Screenshot Chat Scan (`/api/scan-image`), Dual Share (WA + PNG Card), Local Scan History, 12-Scenario Quiz Bank + Best Score, and PWA offline shell.

### Audit Baseline (Observed Gaps in v2)
- **Product Opportunity (Selected for v3):** Quiz scenario #7 teaches Indonesians about *QRIS Palsu / Stiker Timpa (Quishing)*, yet users have no live tool to inspect a QRIS sticker or QR code safely without opening links or triggering a banking app payment screen.
- **URL Security Blind Spot Discovered:** `src/services/analyzer/urlInspector.ts` silently strips `@` userinfo (`https://bca.co.id@evil.xyz`) without raising a critical spoofing flag—this will be patched alongside the QR URL integration.
- **Deferred Hardening Backlog (Tracked for v3.1 after v3 feature launch):**
  1. HTTP Security Headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) in `vercel.json`.
  2. Upstream Gemini `HTTP 503` retry + fallback model (`gemini-2.5-flash-lite`) + server-side `AbortSignal.timeout()` in `server/geminiProxyHandler.ts` & `server/geminiVisionHandler.ts`.
  3. Hero image WebP compression (`hero-juntech.jpg` is currently `669 KB`), React `ErrorBoundary`, Open Graph / Twitter social cards, `robots.txt`, and cleanup of 3 unused SVG assets (`radar-gauge.svg`, `shield-trust.svg`, `think-check-act.svg`).

---

## 2. ADR Comparison Table (Before v2 vs. After Grilling v3)

| Architectural Pillar | Before (v2 Live) | After Grilling (v3 Certified) | Rationale |
| :--- | :--- | :--- | :--- |
| **Core v3 Feature Focus** | Text, URL, & Chat Screenshot analysis | **Dedicated Offline QRIS & QR Safe Inspector (`/qris`)** | Directly addresses one of Indonesia's fastest-growing physical & digital scams (*stiker QRIS timpa* & *quishing*) |
| **QR Decoding & Input** | None | **Live Rear Camera + Upload/Drop/Paste Photo + Paste Raw Payload** via native `BarcodeDetector` + lightweight `jsqr` fallback (100% offline, cross-browser) | Guarantees iOS Safari, Android Chrome, Firefox, and Desktop compatibility with zero image transmission to any server |
| **Navigation & Entry Point** | 3 tabs (`Beranda`, `Analisis Pesan`, `Kuis Keputusan`) | **4th Top-Level Route (`/qris` — "Cek QRIS")** + quick CTA on Dashboard + PWA shortcut in `manifest.webmanifest` | Instant 1-tap access at cashiers/donation boxes; zero crowding of mobile header or Analyzer's 3-tab switcher |
| **Inspection Depth** | Text heuristics + URL inspection | **Full EMVCo QRIS TLV + CRC-16/CCITT-FALSE Parser + Anti-Quishing Engine** (Merchant Name, City, Static vs Dynamic, Amount, Acquirer/PJSP, MCC, Criteria `UMI/UKE/UME/UBE/URE`, Store Name Match Input, URL Inspection + `@` Userinfo Spoof + Dangerous Schemes) | Surfaces concrete physical-vs-digital mismatch signals while never claiming 100% absolute certainty |
| **Privacy, Resilience & Bundle** | Eager-loaded screens; `localStorage` history for Analyzer | **100% Ephemeral QRIS (no `localStorage`), instant camera `track.stop()` cleanup, `React.lazy` code-split `/qris` + `jsqr`, 4 fictional demo presets, & WA Alert Copy** | Protects merchant/user privacy, keeps camera LED strictly off when inactive, avoids bloating Home/Analyzer bundle, and enables instant live demos without a physical QR |

---

## 3. Detailed Technical Decisions

### 3.1. EMVCo QRIS TLV & CRC-16 Parser (`src/services/qris/qrisParser.ts`)
Pure, strict TypeScript (Node 22 `--test` compatible, zero runtime dependencies):
- **TLV Grammar:** Parses recursive `Tag (2 digits) + Length (2 digits) + Value (L chars)` up to Tag `63` (CRC).
- **CRC-16/CCITT-FALSE Verification:** Computes polynomial `0x1021`, init `0xFFFF` over payload up to `6304` and compares against Tag `63` hex value. Invalid checksum immediately raises a **CRITICAL** tampering/corruption warning.
- **Core EMVCo Fields Extracted:**
  - `00` Payload Format Indicator (`01`)
  - `01` Point of Initiation Method (`11` = **QRIS Statis / Stiker**, `12` = **QRIS Dinamis / Layar Kasir**)
  - `26`–`45` Merchant Account Information (Acquirer reverse-domain mapping: GoPay, DANA, OVO, ShopeePay, LinkAja, BCA, BRI, Bank Mandiri, BNI, BSI, Nobu, CIMB Niaga, Bank Syariah, Telkom/Finpay, etc. + subtag `01` Merchant PAN/ID + subtag `03` Criteria `UMI`/`UKE`/`UME`/`UBE`/`URE`)
  - `51` National Merchant ID (`NMID` subtag `02`, criteria subtag `03`)
  - `52` Merchant Category Code (`MCC` mapped to human-readable Indonesian/English categories: Makanan/Minuman, Masjid/Sosial/Donasi, Ritel/Minimarket, Transportasi, Pendidikan, dll.)
  - `53` Transaction Currency (`360` = IDR; flags non-IDR currency mismatch)
  - `54` Transaction Amount (if pre-filled — flags unexpected fixed amounts on static stickers!)
  - `58` Country Code (`ID`; flags non-Indonesian QRIS mismatch)
  - `59` **Merchant Name** (highlighted prominently for instant cashier check)
  - `60` **Merchant City** & `61` Postal Code
- **Human-in-the-Loop Merchant Name Cross-Check:** Optional input box *"Nama toko / masjid yang tertera di lokasi"* computes token/fuzzy similarity against Tag `59` and flags clear mismatches (`TIDAK COCOK` / `PERLU KONFIRMASI`) with transparent educational guidance—never claiming absolute fraud/safety certainty.

### 3.2. Anti-Quishing & Non-QRIS Classification (`src/services/qris/qrAnalyzer.ts`)
Every decoded QR string is classified deterministically without ever opening, fetching, or executing it:
1. **`QRIS_EMVCO`:** Starts with `000201` and parses valid TLV tags → Full EMVCo Anatomy + Static Sticker warning + CRC check + Currency/Country check + Acquirer/Criteria breakdown.
2. **`URL_LINK`:** Matches `http(s)://` or bare domain → Defanged display + full `inspectSingleUrl()` from `src/services/analyzer/urlInspector.ts` (upgraded to also flag **`USERINFO_SPOOF`** when `@` appears in URL authority, e.g., `https://bca.co.id@evil.xyz`).
3. **`DANGEROUS_SCHEME`:** Detects `javascript:`, `data:`, `intent://`, `smsto:`/`sms:`, `tel:`, `wifi:`, `upi:`, `bitcoin:` → High/Medium risk warning explaining why unsolicited QR codes triggering SMS, phone calls, app intents, or rogue Wi-Fi auto-join are dangerous.
4. **`PLAIN_TEXT`:** Read-only defanged text display (with heuristic check if message text contains scam signals).

### 3.3. Hybrid Offline QR Decoding Engine (`src/services/qris/qrDecoder.ts`)
- **Strategy:**
  1. Check native `BarcodeDetector` (`formats: ['qr_code']`) when available (zero JS overhead on Android Chrome / Desktop Chromium).
  2. Fallback cleanly to `jsqr` (`import('jsqr')`, lazy-loaded inside the `/qris` chunk) on iOS Safari, Firefox, or when `BarcodeDetector` returns empty.
- **Image Preprocessing:** Downscale large uploaded/camera frames on offscreen `<canvas>` (max `1280px`) before running `jsqr` so decoding stays snappy (`< 80ms`) on mid-range mobile devices.
- **Camera Lifecycle & Resilience (`src/hooks/useQrisCamera.ts`):**
  - Requests `{ video: { facingMode: { ideal: 'environment' } }, audio: false }`.
  - Runs throttled scan loop (`~200ms` interval) via `requestAnimationFrame` / timer; stops **all** `MediaStreamTrack`s immediately upon:
    - Successful QR detection,
    - Switching input tab (`Kamera` ↔ `Unggah Foto` ↔ `Tempel Teks`),
    - Page visibility hidden (`visibilitychange`), or
    - Component unmount.
  - Graceful error states for `NotAllowedError` (permission denied), `NotFoundError` (no webcam), and non-HTTPS context—always offering 1-click switch to Upload Photo or Paste Payload.

### 3.4. Navigation, Code Splitting, PWA & Modular Architecture
- **Approved New Dependency:** `jsqr` (`pnpm add jsqr` — pure JS, tiny footprint, zero transitive dependencies, bundled strictly inside the lazy `/qris` chunk).
- **Routing (`src/App.tsx` & `src/types/index.ts`):**
  - Extend `ActiveTab = 'dashboard' | 'analyzer' | 'qris' | 'quiz'`.
  - Handle `/qris` and `#/qris` in `getInitialTab()`.
  - Load `QrisInspectorScreen` with `React.lazy(() => import('./components/features/qris/QrisInspectorScreen'))` wrapped in `<Suspense>` with a crisp skeleton loader so Home/Analyzer/Quiz initial bundle does NOT grow.
- **UI & Entry Points:**
  - `Header.tsx`: Add 4th nav item `"Cek QRIS"` / `"QRIS Check"` (`QrCode` icon from Lucide React) in desktop nav pill & mobile drawer (zero impact on mobile 390px topbar width!).
  - `DashboardScreen.tsx`: Add a clean secondary quick-access card/CTA to `/qris`.
  - `Footer.tsx`: Add `/qris` link under Navigation.
  - `public/manifest.webmanifest`: Add PWA `shortcuts` entry for quick `"Cek QRIS"` launch from Home Screen.
- **Component Modularity (all UI files `<= 230` lines):**
  - `src/components/features/qris/QrisInspectorScreen.tsx`
  - `src/components/features/qris/QrisScannerPanel.tsx` (Camera / Upload / Paste tabs + 4 Demo Presets)
  - `src/components/features/qris/QrisReportView.tsx` (EMVCo Merchant Anatomy Card, Store Name Match input, Risk Flags, `UrlInspectionCard` reuse for URL QRs, & Ephemeral WA Alert Copy)
- **Privacy Guarantee:** QRIS inspection results and camera frames stay strictly in React memory (`ephemeral`) — NEVER persisted to `localStorage` and NEVER sent to any server endpoint.

---

## 4. System Architecture Diagram

```mermaid
flowchart TD
    User["User (Android / iOS Safari / Desktop)"] -->|"1. Live Rear Camera"| Cam["useQrisCamera.ts<br/>(facingMode: environment + instant track.stop)"]
    User -->|"2. Upload / Drop / Paste Photo"| Img["Canvas Downscaler (<=1280px)"]
    User -->|"3. Paste Raw Payload / 4 Demo Presets"| Classify["qrAnalyzer.ts (100% Offline)"]

    Cam --> Decode["qrDecoder.ts<br/>(Native BarcodeDetector -> jsQR Fallback)"]
    Img --> Decode
    Decode -->|"Decoded String (Zero Server Call)"| Classify

    Classify -->|"EMVCo 000201..."| Qris["qrisParser.ts<br/>(TLV + CRC-16 + PJSP + MCC + Criteria)"]
    Classify -->|"http(s):// / Domain"| Url["urlInspector.ts<br/>(Lookalike + @ Spoof + .apk + TLD)"]
    Classify -->|"intent:// / SMSTO: / WIFI:"| Scheme["Dangerous Scheme Guard"]

    Qris --> Report["QrisReportView.tsx<br/>(Merchant Match Check + Checklist + WA Alert Copy)"]
    Url --> Report
    Scheme --> Report
```

---

## 5. Implementation Plan & Verification Gate (on `dev`)

1. **Install Approved Dependency:** `pnpm add jsqr` (confirm zero transitive bloat).
2. **Core Offline Services & Security Patch:**
   - Patch `USERINFO_SPOOF` (`@` authority trick) in `src/services/analyzer/urlInspector.ts`.
   - Build `src/services/qris/qrisParser.ts`, `src/services/qris/qrAnalyzer.ts`, `src/services/qris/qrDecoder.ts`, `src/services/qris/qrisSamples.ts`, and `src/services/qris/qrisShareFormatter.ts`.
   - Add comprehensive unit tests (`tests/qrisParser.test.ts` + `@` spoof test in `tests/urlInspector.test.ts`).
3. **UI Components, Camera Hook, Routing & Bilingual Copy:**
   - Build `src/hooks/useQrisCamera.ts` and modular `/qris` components (`QrisInspectorScreen`, `QrisScannerPanel`, `QrisReportView`) following Deep Slate & Swiss Light tokens.
   - Wire lazy `/qris` route in `App.tsx`, nav item in `Header.tsx`, footer link, Dashboard quick-entry, PWA shortcut in `manifest.webmanifest`, and full `id`/`en` translations in `src/i18n/translations.ts`.
4. **Verify & Deploy Preview (`dev`) -> Production (`main` upon approval):**
   - Run `pnpm test`, `pnpm run build` (verify lazy `/qris` chunk separation!), strict TS & hygiene checks, and Desktop (`1440×900`) + Mobile (`390×844`) × Deep Slate & Swiss Light Browser QA including real generated QR code PNG upload decoding via `jsqr`!
5. **Tracked v3.1 Hardening Backlog (Next Iteration):**
   - `vercel.json` HTTP Security Headers (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy), Gemini 503 auto-retry + `gemini-2.5-flash-lite` fallback, `hero-juntech.webp` optimization, `ErrorBoundary`, Open Graph social preview card, and orphan SVG cleanup.
