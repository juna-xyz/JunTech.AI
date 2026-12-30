export type ActiveTab = 'home' | 'blueprint' | 'cysec' | 'network';

export type CySecTab = 'overview' | 'analyzer' | 'qris' | 'quiz';

export type NetworkTab = 'learn' | 'lab' | 'calc' | 'review';

export type AppPath =
  | '/'
  | '/blueprint'
  | '/cysec'
  | '/cysec/analyzer'
  | '/cysec/qris'
  | '/cysec/quiz'
  | '/network'
  | '/network/lab'
  | '/network/calc'
  | '/network/review';

export type AppRoute =
  | { tab: 'home' | 'blueprint' }
  | { tab: 'cysec'; sub: CySecTab }
  | { tab: 'network'; sub: NetworkTab };

export type LocalizedText = Record<'id' | 'en', string>;

export type TechFeedSource = 'Hacker News' | 'DEV';

export interface TechFeedItem {
  id: string;
  title: string;
  /** Always https. The server drops every other scheme. */
  url: string;
  source: TechFeedSource;
}

export interface TechFeedPayload {
  available: boolean;
  items: TechFeedItem[];
  /** When the server last reached an upstream, as an ISO date. */
  updatedAt: string | null;
}

export interface TechTip {
  id: string;
  text: LocalizedText;
}

export type AnalyzerInputMode = 'text' | 'url' | 'screenshot';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type IndicatorCategory =
  | 'URGENCY'
  | 'CREDENTIAL'
  | 'MALICIOUS_LINK'
  | 'FINANCIAL_LURE'
  | 'IMPERSONATION'
  | 'SECRECY';

export interface ObservableIndicator {
  id: string;
  category: IndicatorCategory;
  label: string;
  detectedSnippet?: string;
  severity: 'WARNING' | 'CRITICAL';
  educationalAdvice: string;
}

export interface TriggerSpan {
  start: number;
  end: number;
  text: string;
  indicatorId: string;
  category: IndicatorCategory;
  severity: 'WARNING' | 'CRITICAL';
  label: string;
  educationalAdvice: string;
}

export type SocialEngineeringTacticType =
  | 'URGENCY'
  | 'AUTHORITY_IMPERSONATION'
  | 'FEAR'
  | 'REWARD_BAIT'
  | 'SECRECY';

export interface DetectedTactic {
  type: SocialEngineeringTacticType;
  titleId: string;
  titleEn: string;
  matchedSnippet?: string;
  explanationId: string;
  explanationEn: string;
  severity: 'WARNING' | 'CRITICAL';
}

export type UrlFlagType =
  | 'PUNYCODE_HOMOGRAPH'
  | 'BRAND_TYPOSQUAT'
  | 'RISKY_TLD'
  | 'URL_SHORTENER'
  | 'IP_ADDRESS_HOST'
  | 'EXCESSIVE_SUBDOMAINS'
  | 'INSECURE_HTTP'
  | 'EXECUTABLE_DOWNLOAD'
  | 'USERINFO_SPOOF'
  | 'BACKSLASH_SPOOF';

export interface UrlInspectionFlag {
  type: UrlFlagType;
  severity: 'WARNING' | 'CRITICAL';
  label: string;
  detail: string;
}

export interface UrlInspectionResult {
  rawUrl: string;
  displayUrl: string;
  hostname: string;
  protocol: string;
  riskLevel: RiskLevel;
  matchedOfficialBrand?: string;
  isOfficialVerifiedDomain?: boolean;
  flags: UrlInspectionFlag[];
}

export interface AnalysisReport {
  riskLevel: RiskLevel;
  summaryHeading: string;
  explanation: string;
  detectedIndicators: ObservableIndicator[];
  detectedTactics: DetectedTactic[];
  triggerSpans: TriggerSpan[];
  urlInspections: UrlInspectionResult[];
  safeNextSteps: string[];
  detectionBoundaryNote: string;
  analyzedAt: string;
  language: 'id' | 'en';
  detectedUrlCount: number;
  engineSource: 'LOCAL_HEURISTIC';
}

export interface ScanHistoryEntry {
  id: string;
  preview: string;
  inputText: string;
  mode: AnalyzerInputMode;
  riskLevel: RiskLevel;
  indicatorCount: number;
  urlCount: number;
  analyzedAt: string;
  createdAt: number;
}

export interface SampleMessage {
  id: string;
  title: string;
  scenarioType: string;
  preview: string;
  fullText: string;
  riskHint: RiskLevel;
  tacticTag: string;
}

export interface QuizOption {
  id: string;
  text: string;
  isSafe: boolean;
  feedbackExplanation: string;
}

export interface QuizTrapAnalysis {
  tacticName: string;
  manipulationMechanism: string;
  safetyLesson: string;
}

export interface ScreenshotScanResult {
  extractedText: string;
  senderHeader?: string;
  visualCues: string[];
  detectedLinks: string[];
}

export interface ScreenshotScanApiResponse {
  available: boolean;
  configured?: boolean;
  rateLimited?: boolean;
  retryAfterSeconds?: number;
  result?: ScreenshotScanResult;
  error?: string;
}

export interface QuizStats {
  bestScore: number;
  bestTotal: number;
  sessionsCompleted: number;
  lastPlayedAt: string | null;
}

export type QuizChannel = 'WhatsApp' | 'SMS' | 'Email' | 'Group Chat' | 'Telegram' | 'QRIS';

export interface QuizQuestion {
  id: number;
  channel: QuizChannel;
  scenarioContext: string;
  senderTitle: string;
  timestamp: string;
  messageContent: string;
  questionPrompt: string;
  options: QuizOption[];
  learningTakeaway: string;
  trapAnalysis: QuizTrapAnalysis;
}

export interface QuizUserAnswer {
  questionId: number;
  selectedOptionId: string;
  isSafe: boolean;
}

export interface QuizState {
  currentQuestionIndex: number;
  selectedOptionId: string | null;
  isAnswerSubmitted: boolean;
  userAnswers: QuizUserAnswer[];
  isQuizCompleted: boolean;
}

export type QrPayloadType = 'QRIS_EMVCO' | 'URL_LINK' | 'DANGEROUS_SCHEME' | 'PLAIN_TEXT';

export type QrInputMode = 'camera' | 'upload' | 'paste';

export type QrInitiationMethod = 'STATIC' | 'DYNAMIC' | 'UNKNOWN';

export type QrisCriteriaCode = 'UMI' | 'UKE' | 'UME' | 'UBE' | 'URE' | 'UNKNOWN';

export type MerchantMatchStatus = 'NONE' | 'MATCH' | 'PARTIAL' | 'MISMATCH';

export type QrisFlagSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface QrisFlag {
  id: string;
  severity: QrisFlagSeverity;
  label: string;
  detail: string;
}

export interface QrisAcquirerInfo {
  tag: string;
  gui: string;
  acquirerName: string;
  merchantPan?: string;
  merchantId?: string;
  criteria?: QrisCriteriaCode;
}

export interface ParsedQrisData {
  payloadFormatIndicator: string;
  initiationMethod: QrInitiationMethod;
  merchantName: string;
  merchantCity: string;
  postalCode?: string;
  countryCode: string;
  currencyCode: string;
  currencyLabel: string;
  transactionAmount?: number;
  transactionAmountFormatted?: string;
  /** A fee the QR adds to the amount, such as "Rp 5.000" or "10%". */
  extraFee?: string;
  mcc: string;
  mccLabelId: string;
  mccLabelEn: string;
  acquirers: QrisAcquirerInfo[];
  nmid?: string;
  criteria?: QrisCriteriaCode;
  crcDeclared: string;
  crcComputed: string;
  crcValid: boolean;
  parseWarnings: string[];
}

export interface MerchantNameMatchResult {
  status: MerchantMatchStatus;
  expectedName: string;
  qrMerchantName: string;
  similarityScore: number;
  headline: string;
  explanation: string;
}

export interface DangerousSchemeInfo {
  scheme: string;
  category: string;
  riskLabel: string;
  explanation: string;
  safePreview: string;
}

export interface QrInspectionReport {
  payloadType: QrPayloadType;
  rawLength: number;
  safePreview: string;
  riskLevel: RiskLevel;
  summaryHeading: string;
  explanation: string;
  flags: QrisFlag[];
  qris?: ParsedQrisData;
  urlInspection?: UrlInspectionResult;
  dangerousScheme?: DangerousSchemeInfo;
  plainTextIndicatorCount?: number;
  safeNextSteps: string[];
  detectionBoundaryNote: string;
  analyzedAt: string;
  language: 'id' | 'en';
}

export interface QrisSamplePreset {
  id: string;
  titleId: string;
  titleEn: string;
  badgeId: string;
  badgeEn: string;
  riskHint: RiskLevel;
  expectedStoreHintId?: string;
  expectedStoreHintEn?: string;
  payload: string;
}

export type BlueprintLang = 'id' | 'en';

export type BlueprintAgent = 'claude-code' | 'antigravity' | 'cursor' | 'codex';

export type SkillCategory = 'engineering' | 'design' | 'qa';

export interface BlueprintSkill {
  id: string;
  name: string;
  category: SkillCategory;
  isCustom?: boolean;
  /** GitHub owner/repo the rules were condensed from. Built-in skills only. */
  source?: string;
  /** The source is reading material, so there is no skill to install or load. */
  isGuide?: boolean;
  summary: string;
  rules: string[];
}

export interface BlueprintStackEntry {
  id: string;
  name: string;
  role: string;
  /** Only ever set from a Context7 search result, e.g. "/vercel/next.js". */
  libraryId?: string;
  version?: string;
}

export interface BlueprintState {
  id: string;
  updatedAt: string;
  outputLang: BlueprintLang;
  agent: BlueprintAgent;
  presetId: string;
  projectName: string;
  idea: string;
  goal: string;
  users: string;
  features: string[];
  outOfScope: string[];
  constraints: string[];
  lookAndFeel: string;
  /** Empty means the agent picks the stack and verifies it. */
  stack: BlueprintStackEntry[];
  enabledSkillIds: string[];
  customSkills: BlueprintSkill[];
  includeContext7: boolean;
  /** The agent may ask up to three questions before building. */
  askFirst: boolean;
}

export interface BlueprintKeys {
  gemini: string;
  context7: string;
}
