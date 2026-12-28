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
};
