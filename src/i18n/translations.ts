export type Language = 'id' | 'en';
export type Theme = 'light' | 'dark';

export const TRANSLATIONS = {
  id: {
    // Skip link & A11y
    skipToContent: 'Langsung ke konten utama',

    // Header & Navigation
    navHome: 'Beranda',
    navAnalyzer: 'Analisis Pesan',
    navQuiz: 'Kuis Keputusan',
    categoryBadge: 'Edukasi & Riset',
    tagline: 'Think Before You Click.',
    settingsTitle: 'Pengaturan Sistem',
    languageLabel: 'Bahasa Antarmuka',
    themeLabel: 'Mode Tampilan',
    themeDark: 'Deep Slate',
    themeLight: 'Swiss Light',
    themeToggleToLight: 'Aktifkan mode terang (Swiss Light)',
    themeToggleToDark: 'Aktifkan mode gelap (Deep Slate)',
    motionLabel: 'Preferensi Animasi',
    motionNormal: 'Normal',
    motionReduced: 'Kurangi Gerak',
    cacheSectionLabel: 'Cache Penjelasan AI Sesi Ini',
    clearCacheBtn: 'Bersihkan Cache AI',
    cacheClearedMsg: 'Cache penjelasan sesi berhasil dibersihkan.',
    settingsSavedNote: 'Preferensi tersimpan otomatis di peramban Anda.',
    close: 'Tutup',

    // Dashboard Hero
    heroBadge: 'Platform Edukasi & Analisis Keamanan Siber',
    heroHeadingLead: 'Kenali Ancamannya. Pahami Risikonya.',
    heroHeadingAccent: 'Lindungi Dirimu.',
    heroDesc:
      'Platform literasi keamanan digital berbasis Analyze-Explain-Educate untuk membantu pelajar dan pengguna umum mengenali pesan penipuan, taktik rekayasa sosial, dan tautan berbahaya tanpa istilah teknis yang rumit.',
    heroCtaAnalyze: 'Analisis Pesan Sekarang',
    heroCtaQuiz: 'Mulai Kuis Interaktif',
    heroPill1: 'Heuristik Deterministik Berbasis Bukti',
    heroPill2: 'Estimasi Kualitatif Transparan',
    heroPill3: 'Privasi Lokal & Aman',
    heroOverlayStatus: 'THINK BEFORE YOU CLICK',
    heroOverlayTitle: 'Inspeksi Bukti Sebelum Bertindak',
    heroOverlaySubtitle: 'Setiap pesan diurai dari kata pemicu, taktik psikologis, hingga langkah mitigasi aman.',

    // Analyze -> Explain -> Educate 3-Step Framework
    frameworkBadge: 'ALUR ANALYZE • EXPLAIN • EDUCATE',
    frameworkHeading: 'Kerangka Kerja Perlindungan 3-Langkah',
    frameworkDesc:
      'Tiga kebiasaan praktis untuk memutus rantai manipulasi siber sebelum Anda mengetuk tautan atau membagikan data.',
    step1Num: '01',
    step1Tag: 'Analyze',
    step1Title: 'Telaah Sinyal Teks',
    step1Desc:
      'Pindai pesan untuk mengenali tanda bahaya seperti batas waktu mendadak, tautan domain janggal, atau permintaan kode rahasia.',
    step2Num: '02',
    step2Tag: 'Explain',
    step2Title: 'Pahami Taktik Pelaku',
    step2Desc:
      'Lihat alasan di balik setiap kata pemicu dan pahami trik psikologis seperti urgensi palsu, rasa takut, atau umpan hadiah.',
    step3Num: '03',
    step3Tag: 'Educate',
    step3Title: 'Ambil Tindakan Aman',
    step3Desc:
      'Terapkan langkah mitigasi nyata: jangan klik tautan, jangan bagikan OTP/PIN, dan konfirmasi ke kanal resmi independen.',

    // Quick Scanner Teaser
    teaserBadge: 'SANDBOX PEMINDAIAN CEPAT',
    teaserHeading: 'Simulasi Inspeksi Pesan Mencurigakan',
    teaserDesc:
      'Uji skenario pesan nyata atau ketik teks Anda sendiri untuk melihat bagaimana mesin heuristik mendeteksi indikator risiko secara instan.',
    clientSideNotice: 'Diproses lokal di peramban (teks tidak disimpan)',
    presetLabel: 'Pilih Skenario Kasus Uji:',
    inputLabel: 'Teks Pesan yang Diinspeksi:',
    backToSample: 'Reset ke Skenario',
    inputPlaceholder: 'Tempel atau ketik pesan WhatsApp, SMS, atau email di sini untuk inspeksi cepat...',
    detectNotice: 'Mendeteksi: URL Phishing, Lampiran .APK, Urgensi, Kredensial & Isolasi',
    openFullAnalyzer: 'Buka di Analyzer Lengkap',
    simulationTitle: 'Pratinjau Inspeksi Pesan',
    threatVectorHeading: 'Indikator Bukti Terdeteksi',
    verdictHeading: 'Arah Tindakan Awal:',
    actionDontClick: 'Hentikan interaksi: JANGAN klik atau pasang berkas',
    actionVerify: 'Lanjutkan verifikasi independen secara hati-hati',
    courierTip:
      'Catatan: Bank, ekspedisi, dan instansi resmi tidak pernah meminta kode OTP/PIN atau pemasangan file .APK melalui pesan chat.',
    noThreatsDetected: 'Belum terdeteksi pola manipulasi umum pada teks ini. Tetap verifikasi pengirimnya.',
    teaserMinLengthHint: 'Masukkan minimal 5 karakter untuk melihat evaluasi heuristik langsung.',

    // Threat Tactics Educational Library
    tacticsBadge: 'PUSTAKA TAKTIK REKAYASA SOSIAL',
    tacticsHeading: '4 Pola Manipulasi yang Paling Sering Menjebak',
    tacticsDesc:
      'Klik kartu taktik di bawah ini untuk melihat tanda merah utama, langkah pertahanan, dan langsung menguji contoh kasusnya di Analyzer.',
    tacticsExpandHint: 'Lihat tanda bahaya & uji pola',
    tacticsCollapseHint: 'Tutup detail',
    tacticsRedFlagsLabel: 'Ciri Umum di Pesan:',
    tacticsDefenseLabel: 'Cara Melindungi Diri:',
    tacticsTestAction: 'Uji Pola Ini di Analyzer',

    // Quiz Callout & Trust Note
    quizBannerTitle: 'Latih Naluri Pengambilan Keputusan Anda',
    quizBannerDesc:
      'Hadapi 5 skenario kasus nyata Indonesia (kurir .APK, SMS bank palsu, invoice fiktif, hoaks subsidi, dan peniruan rekan kerja) lengkap dengan bedah taktik.',
    trustTitle: 'Komitmen Transparansi & Batasan Sistem',
    trustBody:
      'JunTech.AI diposisikan sebagai platform edukasi keamanan siber berbantuan AI, bukan antivirus maupun sistem verifikasi mutlak. Selalu konfirmasi informasi penting melalui saluran resmi.',

    // Analyzer Screen
    analyzerBadge: 'Meja Kerja Forensik Teks',
    analyzerSubtitle: 'Modul Analisis Lokal + Penjelasan AI Opsional',
    analyzerHeading: 'Penganalisis Pesan & Tautan Mencurigakan',
    analyzerDesc:
      'Tempel teks SMS, pesan WhatsApp, atau email untuk memeriksa indikator rekayasa sosial berbasis bukti. Tautan yang ditempel tidak akan pernah dikunjungi atau dibuka oleh sistem.',
    engineStatusPill: 'Mesin Heuristik Deterministik v3.0',
    casesAvailable: 'Skenario Uji',
    privacyNoticeTitle: 'Peringatan Privasi & Input Aman',
    privacyNoticeDesc:
      'Jangan pernah memasukkan kata sandi, kode OTP aktif, PIN perbankan, atau nomor KTP/NIK pribadi Anda ke kotak formulir mana pun.',
    loadSampleTitle: 'Muat Contoh Kasus Uji',
    inputBoxTitle: 'Teks Pesan yang Ingin Diperiksa',
    heuristicBadge: 'Evaluasi Lokal',
    analyzerPlaceholder:
      'Tempel pesan mencurigakan dari WhatsApp, SMS, Telegram, atau email di sini untuk dianalisis...',
    clearBtn: 'Bersihkan',
    analyzeBtn: 'Analisis Pesan',
    analyzingBtn: 'Memindai Indikator...',
    charCount: 'karakter',
    shortcutHint: 'Tekan Ctrl+Enter untuk menganalisis cepat',
    minCharError: 'Teks terlalu pendek. Masukkan minimal 10 karakter agar indikator dapat dievaluasi.',
    privacyPill: 'Evaluasi heuristik berjalan lokal di peramban; URL tidak pernah dikunjungi otomatis.',

    // Analyzer States & Evidence Report
    emptyTitle: 'Siap Menganalisis Pesan',
    emptyDesc:
      'Tempel pesan yang ingin Anda periksa di panel kiri atau pilih salah satu dari 4 skenario uji (termasuk contoh pesan aman) untuk melihat laporan bukti lengkap.',
    loadingTitle: 'Memindai pola rekayasa sosial & indikator risiko...',
    loadingDesc: 'Menormalisasi teks, memeriksa tuntutan urgensi, permintaan OTP, tautan mencurigakan, dan taktik manipulasi.',
    errorTitle: 'Analisis Tidak Dapat Diproses',
    dismissBtn: 'Mengerti',

    evidenceStatusTitle: 'Estimasi Tingkat Risiko Kualitatif',
    forensicMethodology: 'Mesin Evaluasi',
    heuristicDetectionLabel: 'Heuristik Deterministik Lokal',
    evidenceSummaryTitle: 'Ringkasan Temuan',
    threatClassificationTitle: 'Sebaran Keparahan',
    urlCountLabel: 'URL Terdeteksi (Tidak Dibuka)',
    riskHigh: 'ESTIMASI RISIKO TINGGI',
    riskMedium: 'ESTIMASI RISIKO SEDANG',
    riskLow: 'ESTIMASI RISIKO RENDAH',
    riskGaugeLow: 'RENDAH',
    riskGaugeMedium: 'SEDANG',
    riskGaugeHigh: 'TINGGI',
    criticalLabel: 'Kritis',
    warningLabel: 'Waspada',
    cleanLabel: 'Bersih',
    detectedLabel: 'Terdeteksi',
    noIndicators: 'Tidak ditemukan indikator ancaman umum dalam pesan ini.',
    triggerWordInspection: 'Inspeksi Kata Pemicu dalam Teks',
    criticalTrigger: 'Pemicu Kritis',
    warningTrigger: 'Pemicu Waspada',
    hoverWordHint: 'Ketuk atau klik frasa yang disorot untuk melihat penjelasan indikator dan alasannya.',
    selectedTriggerLabel: 'Detail Kata Pemicu Terpilih',
    noTriggerSelectedHint: 'Pilih frasa yang disorot di atas untuk membedah alasan mengapa kata tersebut ditandai.',
    socialIndicatorsTitle: 'Indikator Teramati Berbasis Bukti',
    cleanMessageNote:
      'Tidak terdeteksi pola manipulasi umum seperti urgensi paksa, lampiran .APK, domain phishing, atau permintaan kredensial. Tetap waspada terhadap konteks pengirim.',
    triggerWordLabel: 'Bukti Teks:',
    tacticsSectionTitle: 'Taktik Psikologis Rekayasa Sosial',
    tacticsSectionDesc: 'Pola manipulasi emosi atau otoritas yang teridentifikasi dalam pesan.',
    noTacticsDetected:
      'Tidak terdeteksi taktik psikologis umum (urgensi palsu, intimidasi, umpan hadiah, peniruan otoritas, atau isolasi rahasia).',
    tacticTriggerSnippet: 'Frasa Pemicu:',
    whyDangerousTitle: 'Mengapa Pola Ini Perlu Diwaspadai?',
    mitigationProtocolTitle: 'Langkah Mitigasi Aman yang Disarankan',
    securedOf: 'selesai',
    stepDone: 'Selesai',

    // AI Explanation Panel (Separated from Heuristic Engine)
    aiTitle: 'Penjelasan Kontekstual Gemini AI',
    aiOptional: 'Opsional · Terpisah dari Hasil Heuristik',
    aiConsentPrompt: 'Minta Penjelasan Tambahan dari Gemini AI?',
    aiConsentDesc:
      'Hanya ringkasan indikator terdeteksi yang telah disanitasi (tingkat risiko, label kategori, dan maksimal 3 potongan frasa pemicu) yang dikirim ke endpoint server — bukan seluruh teks pesan pribadi Anda.',
    aiConsentWarning:
      'Jangan kirim pesan yang memuat informasi rahasia. Penjelasan AI bersifat pelengkap edukatif dan tidak mengubah penilaian deterministik di atas.',
    aiExplainBtn: 'Jelaskan dengan Gemini AI',
    privacyPolicy: 'Kebijakan Privasi Google',
    aiLoading: 'Menghubungi endpoint server Gemini AI...',
    aiLoadingSub: 'Mengirim ringkasan temuan tersanitasi. Proses dapat dibatalkan kapan saja.',
    cancelBtn: 'Batalkan',
    aiUnavailable: 'Gemini AI Belum Aktif di Server',
    aiUnavailableDesc:
      'Endpoint server belum memiliki GEMINI_API_KEY aktif atau tidak tersedia di environment ini. Penjelasan lokal deterministik di bawah tetap dapat digunakan sepenuhnya.',
    aiErrorTitle: 'Gagal Mendapatkan Penjelasan Gemini AI',
    retryBtn: 'Coba Lagi',
    aiResultHeader: 'Hasil Penjelasan Kontekstual Gemini AI',
    aiPrevResultBadge: 'Hasil Tersimpan Sebelumnya',
    aiDisclaimer:
      'Dihasilkan oleh Google Gemini berdasarkan ringkasan indikator sanitasi sebagai alat bantu belajar. Tetap prioritaskan verifikasi bukti di atas.',
    aiSummaryLabel: 'Ringkasan Kontekstual AI',
    aiIndicatorsLabel: 'Poin Waspada Menurut AI',
    aiExplanationLabel: 'Uraian Bahasa Sederhana',
    aiRecommendationsLabel: 'Saran Tambahan dari AI',
    reAnalyzeAi: 'Minta Penjelasan Ulang',
    aiHide: 'Sembunyikan panel AI',
    aiShow: 'Tampilkan panel AI',
    aiClose: 'Tutup Hasil AI',
    aiBack: 'Kembali',

    // Local Deterministic Fallback
    localExplanationBadge: 'Penjelasan Lokal Deterministik',
    localExplanationTitle: 'Penjelasan Edukatif Mesin Lokal (Tanpa API)',
    localExplanationSubtitle:
      'Dihasilkan langsung dari temuan heuristik lokal Anda secara transparan tanpa koneksi ke layanan eksternal.',
    localSummaryLabel: 'Ringkasan Evaluasi Lokal',
    localTacticsLabel: 'Taktik yang Teramati',
    localSafetyLabel: 'Tindakan Keamanan Prioritas',
    rateLimitCooldownText:
      'Batas kuota permintaan Gemini AI sedang tercapai (HTTP 429). Silakan tunggu jeda atau gunakan penjelasan lokal deterministik di bawah ini.',
    retryInCooldown: 'Tunggu ({seconds}d)',

    // Quiz Screen
    quizBadge: 'Laboratorium Latihan Keputusan',
    quizHeading: 'Kuis Keputusan Siber',
    quizDesc:
      'Uji kepekaan Anda menghadapi 5 skenario pesan nyata di Indonesia. Pilih tindakan paling aman dan pelajari pola jebakannya.',
    interactiveQuizBadge: 'Latihan Interaktif',
    quizBadgeSub: '5 Skenario Indonesia',
    scenarioLabel: 'Skenario',
    scenarioOf: 'dari',
    scenarioTrackerTitle: 'Pelacak Skenario',
    scenarioProgressTitle: 'Progres Skenario',
    activeLabel: 'Aktif',
    scoringTitle: 'Aturan Penilaian',
    scoringRule1: 'Keputusan aman bernilai 1 poin ketahanan digital.',
    scoringRule2: 'Keputusan berisiko bernilai 0 poin dan menampilkan bedah taktik.',
    scoringRule3: 'Skor 5/5: Sangat Waspada • 3–4/5: Cukup Waspada.',
    thinkBeforeReminderTitle: 'Think Before You Click.',
    thinkBeforeReminderDesc:
      'Selalu verifikasi melalui saluran resmi yang terpisah dari pesan yang Anda terima.',
    submitAnswer: 'Konfirmasi Pilihan',
    optionLabel: 'Pilihan',
    selectedBadge: 'Dipilih',
    safestRecommendation: 'Tindakan Paling Aman',
    unverifiedSenderPill: 'Pengirim Belum Terverifikasi',
    channelLabel: 'Kanal:',
    chooseOnePrompt: 'Pilih satu tindakan yang menurut Anda paling aman:',
    keyboardQuizHint: 'Pintasan: tombol 1–3 untuk memilih opsi, Enter untuk konfirmasi.',
    nextScenario: 'Skenario Berikutnya',
    finishQuiz: 'Lihat Skor Akhir',
    feedbackCorrect: 'KEPUTUSAN AMAN & TEPAT',
    feedbackIncorrect: 'TINDAKAN INI BERISIKO TINGGI',
    decisionSafe: 'Aman',
    decisionRisky: 'Berisiko',
    learningPoint: 'Poin Kunci:',
    explainTrapTitle: 'Bedah Taktik Jebakan',
    explainTrapSubtitle: 'Bagaimana pelaku mencoba mengarahkan keputusan korban pada skenario ini.',
    tacticNameLabel: 'Taktik:',
    howItManipulatesLabel: 'Mekanisme Manipulasi:',
    practicalLessonLabel: 'Pelajaran Keamanan:',
    retakeQuizBtn: 'Ulangi Kuis',
    tryAnalyzePersonal: 'Uji Pesan di Analyzer',
    goToHome: 'Kembali ke Beranda',
    scenarioEvaluation: 'Ringkasan Evaluasi Per Skenario',
    safeLabel: 'Aman',
    riskyLabel: 'Berisiko',
    scoreHeadingTitle: 'Skor Ketahanan:',
    scoreHeadingSub: 'Keputusan Tepat',
    verdictHighlyVigilant: 'Sangat Waspada — Pertahanan Siber Kuat',
    verdictAdequatelyVigilant: 'Cukup Waspada — Nalar Kritis Baik',
    verdictNeedsVigilance: 'Perlu Tingkatkan Kewaspadaan',
    quizResultPerfect:
      'Luar biasa! Anda berhasil mengenali seluruh taktik rekayasa sosial dan memilih langkah verifikasi yang aman di setiap skenario.',
    quizResultGood:
      'Bagus! Sebagian besar keputusan Anda sudah tepat. Tinjau kembali skenario yang masih keliru agar semakin peka terhadap jebakan urgensi.',
    quizResultNeedsPractice:
      'Masih ada jebakan yang berhasil memancing tindakan berisiko. Pelajari kembali mekanisme taktik di atas dan ingat prinsip: Think Before You Click.',

    // Footer
    footerDesc:
      'Inisiatif edukasi keamanan digital untuk membantu pelajar dan masyarakat Indonesia berpikir kritis sebelum mengeklik tautan atau membagikan data pribadi.',
    footerNavTitle: 'Navigasi Utama',
    footerNavHome: 'Beranda & Kerangka 3-Langkah',
    footerNavAnalyzer: 'Penganalisis Pesan Berbasis Bukti',
    footerNavQuiz: 'Kuis Keputusan Siber (5 Skenario)',
    footerHotlineTitle: 'Saluran Aduan Resmi Indonesia',
    footerEmergency:
      'Keadaan darurat perbankan: Segera hubungi call center resmi yang tercetak di kartu ATM atau aplikasi m-banking Anda.',
    footerDisclaimer:
      'Disclaimer: Hasil analisis bersifat edukatif berbasis indikator teks umum dan estimasi risiko, bukan jaminan keamanan mutlak.',
    footerCopyright: 'JunTech.AI — Edukasi & Riset Keamanan Digital.',
  },
  en: {
    // Skip link & A11y
    skipToContent: 'Skip to main content',

    // Header & Navigation
    navHome: 'Home',
    navAnalyzer: 'Message Analyzer',
    navQuiz: 'Decision Quiz',
    categoryBadge: 'Education & Research',
    tagline: 'Think Before You Click.',
    settingsTitle: 'System Settings',
    languageLabel: 'Interface Language',
    themeLabel: 'Display Theme',
    themeDark: 'Deep Slate',
    themeLight: 'Swiss Light',
    themeToggleToLight: 'Switch to light mode (Swiss Light)',
    themeToggleToDark: 'Switch to dark mode (Deep Slate)',
    motionLabel: 'Motion Preference',
    motionNormal: 'Normal',
    motionReduced: 'Reduced Motion',
    cacheSectionLabel: 'Session AI Explanation Cache',
    clearCacheBtn: 'Clear AI Cache',
    cacheClearedMsg: 'Session AI explanation cache cleared.',
    settingsSavedNote: 'Preferences are saved automatically in your browser.',
    close: 'Close',

    // Dashboard Hero
    heroBadge: 'Cybersecurity Awareness & Analysis Platform',
    heroHeadingLead: 'Spot the Threat. Understand the Risk.',
    heroHeadingAccent: 'Protect Yourself.',
    heroDesc:
      'An interactive Analyze-Explain-Educate literacy platform helping students and everyday users identify scam messages, social engineering tactics, and suspicious links without overwhelming jargon.',
    heroCtaAnalyze: 'Analyze a Message',
    heroCtaQuiz: 'Start Interactive Quiz',
    heroPill1: 'Evidence-Based Deterministic Heuristics',
    heroPill2: 'Transparent Qualitative Risk',
    heroPill3: 'Local & Privacy-First',
    heroOverlayStatus: 'THINK BEFORE YOU CLICK',
    heroOverlayTitle: 'Inspect Evidence Before Acting',
    heroOverlaySubtitle: 'Every message is broken down into trigger spans, psychological tactics, and safe next steps.',

    // Analyze -> Explain -> Educate 3-Step Framework
    frameworkBadge: 'ANALYZE • EXPLAIN • EDUCATE WORKFLOW',
    frameworkHeading: '3-Step Digital Protection Framework',
    frameworkDesc:
      'Three practical habits to break social engineering chains before clicking links or sharing sensitive information.',
    step1Num: '01',
    step1Tag: 'Analyze',
    step1Title: 'Inspect Text Signals',
    step1Desc:
      'Scan incoming messages for warning cues like tight deadlines, lookalike domains, unexpected rewards, or secret code demands.',
    step2Num: '02',
    step2Tag: 'Explain',
    step2Title: 'Understand the Tactic',
    step2Desc:
      'See why each highlighted trigger phrase is suspicious and learn the psychology behind urgency, fear, or impersonation.',
    step3Num: '03',
    step3Tag: 'Educate',
    step3Title: 'Take Safe Action',
    step3Desc:
      'Follow concrete safety steps: avoid untrusted links, protect OTP/PINs, and verify independently via official channels.',

    // Quick Scanner Teaser
    teaserBadge: 'QUICK INSPECTION SANDBOX',
    teaserHeading: 'Try Live Message Risk Inspection',
    teaserDesc:
      'Pick a realistic scenario or type your own text to see how the deterministic heuristic engine spots manipulation signals in real time.',
    clientSideNotice: 'Runs locally in your browser (nothing stored)',
    presetLabel: 'Choose a Test Case Scenario:',
    inputLabel: 'Message Text Under Inspection:',
    backToSample: 'Reset to Scenario',
    inputPlaceholder: 'Paste or type a WhatsApp, SMS, or email message here for quick inspection...',
    detectNotice: 'Detects: Phishing URLs, .APK Payloads, Urgency, Credentials & Secrecy',
    openFullAnalyzer: 'Open in Full Analyzer',
    simulationTitle: 'Message Inspection Preview',
    threatVectorHeading: 'Detected Evidence Indicators',
    verdictHeading: 'Initial Action Guidance:',
    actionDontClick: 'Pause interaction: DO NOT click or install files',
    actionVerify: 'Verify independently through official channels',
    courierTip:
      'Note: Legitimate banks, couriers, and agencies never ask for OTP/PIN codes or .APK installations via chat.',
    noThreatsDetected: 'No common manipulation patterns detected in this text. Still verify the sender.',
    teaserMinLengthHint: 'Type at least 5 characters to see live heuristic evaluation.',

    // Threat Tactics Educational Library
    tacticsBadge: 'SOCIAL ENGINEERING PLAYBOOK',
    tacticsHeading: '4 Common Manipulation Patterns to Watch For',
    tacticsDesc:
      'Select any tactic card below to inspect key red flags, practical defenses, and test a matching scenario directly in the Analyzer.',
    tacticsExpandHint: 'View red flags & test pattern',
    tacticsCollapseHint: 'Hide details',
    tacticsRedFlagsLabel: 'Common Red Flags:',
    tacticsDefenseLabel: 'How to Defend:',
    tacticsTestAction: 'Test Pattern in Analyzer',

    // Quiz Callout & Trust Note
    quizBannerTitle: 'Sharpen Your Cyber Decision Instincts',
    quizBannerDesc:
      'Practice with 5 realistic everyday scenarios (.APK courier bait, bank smishing, bogus invoices, subsidy chains, and coworker impersonation) with full tactic breakdowns.',
    trustTitle: 'Transparency Commitment & Detection Boundaries',
    trustBody:
      'JunTech.AI is an AI-assisted cybersecurity education platform, not an antivirus or absolute verification system. Always verify sensitive requests through independent official channels.',

    // Analyzer Screen
    analyzerBadge: 'Forensic Text Workbench',
    analyzerSubtitle: 'Local Heuristic Engine + Optional AI Explanation',
    analyzerHeading: 'Suspicious Message & Link Analyzer',
    analyzerDesc:
      'Paste SMS, WhatsApp, or email text to inspect evidence-based social engineering indicators safely. Pasted URLs are never visited, fetched, or executed.',
    engineStatusPill: 'Deterministic Heuristic Engine v3.0',
    casesAvailable: 'Test Cases',
    privacyNoticeTitle: 'Privacy & Safe Input Reminder',
    privacyNoticeDesc:
      'Never paste real passwords, active SMS OTP codes, banking PINs, or national ID numbers into any online input box.',
    loadSampleTitle: 'Load Test Scenario',
    inputBoxTitle: 'Message Text to Inspect',
    heuristicBadge: 'Local Evaluation',
    analyzerPlaceholder:
      'Paste suspicious text from WhatsApp, SMS, Telegram, or email here for inspection...',
    clearBtn: 'Clear',
    analyzeBtn: 'Analyze Message',
    analyzingBtn: 'Scanning Indicators...',
    charCount: 'characters',
    shortcutHint: 'Press Ctrl+Enter to analyze quickly',
    minCharError: 'Message is too short. Please enter at least 10 characters for evaluation.',
    privacyPill: 'Heuristic evaluation runs locally in your browser; URLs are never automatically opened.',

    // Analyzer States & Evidence Report
    emptyTitle: 'Ready to Inspect a Message',
    emptyDesc:
      'Paste a message on the left or choose one of the 4 test scenarios (including a safe message baseline) to view the full evidence breakdown.',
    loadingTitle: 'Scanning social engineering patterns & risk signals...',
    loadingDesc: 'Normalizing text, checking artificial urgency, OTP requests, suspicious links, and psychological tactics.',
    errorTitle: 'Inspection Could Not Proceed',
    dismissBtn: 'Dismiss',

    evidenceStatusTitle: 'Qualitative Risk Estimate',
    forensicMethodology: 'Evaluation Engine',
    heuristicDetectionLabel: 'Local Deterministic Heuristics',
    evidenceSummaryTitle: 'Findings Summary',
    threatClassificationTitle: 'Severity Breakdown',
    urlCountLabel: 'URLs Detected (Not Visited)',
    riskHigh: 'ESTIMATED HIGH RISK',
    riskMedium: 'ESTIMATED MEDIUM RISK',
    riskLow: 'ESTIMATED LOW RISK',
    riskGaugeLow: 'LOW',
    riskGaugeMedium: 'MEDIUM',
    riskGaugeHigh: 'HIGH',
    criticalLabel: 'Critical',
    warningLabel: 'Warning',
    cleanLabel: 'Clean',
    detectedLabel: 'Detected',
    noIndicators: 'No common threat indicators found in this message.',
    triggerWordInspection: 'Trigger Phrase Inspection in Message',
    criticalTrigger: 'Critical Trigger',
    warningTrigger: 'Warning Trigger',
    hoverWordHint: 'Tap or click any highlighted phrase to inspect why it was flagged.',
    selectedTriggerLabel: 'Selected Trigger Detail',
    noTriggerSelectedHint: 'Select any highlighted phrase above to view its category and safety guidance.',
    socialIndicatorsTitle: 'Evidence-Based Observed Indicators',
    cleanMessageNote:
      'No common manipulation signals such as forced urgency, .APK payloads, phishing domains, or credential requests were detected. Always verify sender context.',
    triggerWordLabel: 'Matched Evidence:',
    tacticsSectionTitle: 'Psychological Social Engineering Tactics',
    tacticsSectionDesc: 'Emotional or authority manipulation vectors identified in the message.',
    noTacticsDetected:
      'No common psychological tactics detected (artificial urgency, fear pressure, reward bait, authority impersonation, or forced secrecy).',
    tacticTriggerSnippet: 'Trigger Phrase:',
    whyDangerousTitle: 'Why Should You Be Cautious?',
    mitigationProtocolTitle: 'Recommended Safe Next Steps',
    securedOf: 'completed',
    stepDone: 'Done',

    // AI Explanation Panel (Separated from Heuristic Engine)
    aiTitle: 'Gemini AI Contextual Explanation',
    aiOptional: 'Optional · Separated from Heuristic Results',
    aiConsentPrompt: 'Request Additional Explanation from Gemini AI?',
    aiConsentDesc:
      'Only a sanitized indicator summary (risk level, category labels, and up to 3 short trigger snippets) is sent to the server endpoint — never your raw personal message.',
    aiConsentWarning:
      'Do not proceed if the message holds private personal secrets. AI explanations are educational and never replace the deterministic evidence above.',
    aiExplainBtn: 'Explain with Gemini AI',
    privacyPolicy: 'Google Privacy Policy',
    aiLoading: 'Contacting Gemini AI server endpoint...',
    aiLoadingSub: 'Sending sanitized findings summary. You can cancel anytime.',
    cancelBtn: 'Cancel',
    aiUnavailable: 'Gemini AI Not Configured on Server',
    aiUnavailableDesc:
      'No active GEMINI_API_KEY was found on the server endpoint in this environment. The deterministic local explanation below remains fully available.',
    aiErrorTitle: 'Unable to Reach Gemini AI',
    retryBtn: 'Retry',
    aiResultHeader: 'Gemini AI Contextual Explanation',
    aiPrevResultBadge: 'Cached Previous Result',
    aiDisclaimer:
      'Generated by Google Gemini from sanitized indicator summaries as a learning aid. Always prioritize the deterministic evidence report above.',
    aiSummaryLabel: 'AI Contextual Summary',
    aiIndicatorsLabel: 'AI-Highlighted Warning Cues',
    aiExplanationLabel: 'Plain-Language Breakdown',
    aiRecommendationsLabel: 'Additional AI Recommendations',
    reAnalyzeAi: 'Regenerate Explanation',
    aiHide: 'Hide AI panel',
    aiShow: 'Show AI panel',
    aiClose: 'Dismiss AI Result',
    aiBack: 'Back',

    // Local Deterministic Fallback
    localExplanationBadge: 'Local Deterministic Fallback',
    localExplanationTitle: 'Local Educational Breakdown (No External API)',
    localExplanationSubtitle:
      'Generated transparently by your browser heuristic engine without external API dependencies.',
    localSummaryLabel: 'Local Evaluation Summary',
    localTacticsLabel: 'Observed Psychological Tactics',
    localSafetyLabel: 'Priority Safety Actions',
    rateLimitCooldownText:
      'Gemini AI request quota was temporarily reached (HTTP 429). Wait briefly or use the deterministic local breakdown below.',
    retryInCooldown: 'Wait ({seconds}s)',

    // Quiz Screen
    quizBadge: 'Decision Practice Lab',
    quizHeading: 'Cyber Decision Quiz',
    quizDesc:
      'Test your instincts across 5 realistic message scenarios. Choose the safest response and examine how each manipulation trap works.',
    interactiveQuizBadge: 'Interactive Practice',
    quizBadgeSub: '5 Realistic Scenarios',
    scenarioLabel: 'Scenario',
    scenarioOf: 'of',
    scenarioTrackerTitle: 'Scenario Tracker',
    scenarioProgressTitle: 'Scenario Progress',
    activeLabel: 'Active',
    scoringTitle: 'Scoring Rules',
    scoringRule1: 'Safe decision earns 1 digital resilience point.',
    scoringRule2: 'Risky decision earns 0 points and reveals the trap breakdown.',
    scoringRule3: '5/5: Highly Vigilant • 3–4/5: Adequately Vigilant.',
    thinkBeforeReminderTitle: 'Think Before You Click.',
    thinkBeforeReminderDesc:
      'Always verify sensitive requests via official channels separate from the incoming message.',
    submitAnswer: 'Confirm Decision',
    optionLabel: 'Option',
    selectedBadge: 'Selected',
    safestRecommendation: 'Safest Action',
    unverifiedSenderPill: 'Unverified Sender',
    channelLabel: 'Channel:',
    chooseOnePrompt: 'Select the safest action to take:',
    keyboardQuizHint: 'Shortcuts: press 1–3 to choose an option, Enter to confirm.',
    nextScenario: 'Next Scenario',
    finishQuiz: 'View Final Score',
    feedbackCorrect: 'SAFE & SMART DECISION',
    feedbackIncorrect: 'HIGH-RISK ACTION',
    decisionSafe: 'Safe',
    decisionRisky: 'Risky',
    learningPoint: 'Key Takeaway:',
    explainTrapTitle: 'Trap Anatomy Breakdown',
    explainTrapSubtitle: 'How an attacker attempts to steer the victim in this scenario.',
    tacticNameLabel: 'Tactic:',
    howItManipulatesLabel: 'Manipulation Mechanism:',
    practicalLessonLabel: 'Safety Lesson:',
    retakeQuizBtn: 'Retake Quiz',
    tryAnalyzePersonal: 'Test Message in Analyzer',
    goToHome: 'Back to Home',
    scenarioEvaluation: 'Scenario-by-Scenario Evaluation',
    safeLabel: 'Safe',
    riskyLabel: 'Risky',
    scoreHeadingTitle: 'Resilience Score:',
    scoreHeadingSub: 'Safe Decisions',
    verdictHighlyVigilant: 'Highly Vigilant — Strong Cyber Resilience',
    verdictAdequatelyVigilant: 'Adequately Vigilant — Good Critical Thinking',
    verdictNeedsVigilance: 'Needs Higher Vigilance',
    quizResultPerfect:
      'Outstanding! You spotted every social engineering tactic and chose independent verification across all scenarios.',
    quizResultGood:
      'Well done! Most of your instincts are solid. Review any missed scenario to sharpen your defenses against artificial urgency.',
    quizResultNeedsPractice:
      'A few scenarios still lured you into risky choices. Review the trap breakdowns above and keep practicing: Think Before You Click.',

    // Footer
    footerDesc:
      'A cybersecurity literacy initiative empowering students and everyday internet users to think critically before clicking links or sharing sensitive data.',
    footerNavTitle: 'Navigation',
    footerNavHome: 'Home & 3-Step Framework',
    footerNavAnalyzer: 'Evidence-Based Message Analyzer',
    footerNavQuiz: 'Cyber Decision Quiz (5 Scenarios)',
    footerHotlineTitle: 'Official Reporting Channels (ID)',
    footerEmergency:
      'Banking emergency: Call only the official hotline printed on the back of your ATM card or inside your official banking app.',
    footerDisclaimer:
      'Disclaimer: Analysis outputs are educational risk estimates based on common text patterns, never an absolute guarantee of safety or fraud.',
    footerCopyright: 'JunTech.AI — Cybersecurity Education & Research.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS['id'];
