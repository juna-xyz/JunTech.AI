export type ActiveTab = 'dashboard' | 'analyzer' | 'quiz';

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

export interface AnalysisReport {
  riskLevel: RiskLevel;
  summaryHeading: string;
  explanation: string;
  detectedIndicators: ObservableIndicator[];
  detectedTactics: DetectedTactic[];
  triggerSpans: TriggerSpan[];
  safeNextSteps: string[];
  detectionBoundaryNote: string;
  analyzedAt: string;
  language: 'id' | 'en';
  detectedUrlCount: number;
  engineSource: 'LOCAL_HEURISTIC';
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

export type QuizChannel = 'WhatsApp' | 'SMS' | 'Email' | 'Group Chat' | 'Telegram';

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
