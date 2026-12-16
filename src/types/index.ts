export type ActiveTab = 'dashboard' | 'analyzer' | 'quiz';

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
  | 'EXECUTABLE_DOWNLOAD';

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
