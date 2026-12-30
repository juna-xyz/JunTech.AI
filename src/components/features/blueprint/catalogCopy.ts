import type { SkillCategory } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import type { BlueprintPreset } from '../../../services/blueprint/presets';

export const STARTER_COPY: Record<BlueprintPreset['id'], { title: TranslationKey; description: TranslationKey }> = {
  'web-app': { title: 'bpPresetWeb', description: 'bpPresetWebDesc' },
  landing: { title: 'bpPresetLanding', description: 'bpPresetLandingDesc' },
  api: { title: 'bpPresetApi', description: 'bpPresetApiDesc' },
  'agent-cli': { title: 'bpPresetCli', description: 'bpPresetCliDesc' },
  'store-dashboard': { title: 'bpPresetDashboard', description: 'bpPresetDashboardDesc' },
  portfolio: { title: 'bpPresetPortfolio', description: 'bpPresetPortfolioDesc' },
};

export const CATEGORY_LABELS: Record<SkillCategory, TranslationKey> = {
  engineering: 'bpCategoryEngineering',
  design: 'bpCategoryDesign',
  qa: 'bpCategoryQa',
};

export const SKILL_DESCRIPTIONS: Record<string, TranslationKey> = {
  ponytail: 'bpSkillPonytail',
  'code-deslop': 'bpSkillDeslop',
  'ui-ux-pro-max': 'bpSkillUiux',
  impeccable: 'bpSkillImpeccable',
  'frontend-design': 'bpSkillFrontend',
  'emil-design-eng': 'bpSkillEmil',
  'design-taste-frontend': 'bpSkillTaste',
  'break-ui': 'bpSkillBreak',
  'a11y-debugging': 'bpSkillA11y',
  'test-driven-development': 'bpSkillTdd',
  'systematic-debugging': 'bpSkillDebugging',
  'api-and-interface-design': 'bpSkillApiDesign',
  'security-and-hardening': 'bpSkillSecurity',
  'llm-app-patterns': 'bpSkillLlm',
  'measured-experiments': 'bpSkillExperiments',
  'verification-before-completion': 'bpSkillVerify',
  'requesting-code-review': 'bpSkillReview',
  'performance-optimization': 'bpSkillPerformance',
  'shipping-and-launch': 'bpSkillLaunch',
};
