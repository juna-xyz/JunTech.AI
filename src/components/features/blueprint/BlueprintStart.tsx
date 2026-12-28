import React from 'react';
import { ChevronRight, Globe, Megaphone, Server, SquareTerminal, type LucideIcon } from 'lucide-react';
import type { TranslationKey } from '../../../i18n/translations';
import { useSettings } from '../../../context/SettingsContext';
import { BLUEPRINT_PRESETS, type BlueprintPreset } from '../../../services/blueprint/presets';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { buttonPressClass, pressClass } from './BlueprintFields';

const PRESET_META: Record<
  BlueprintPreset['id'],
  { icon: LucideIcon; title: TranslationKey; description: TranslationKey }
> = {
  'web-app': { icon: Globe, title: 'bpPresetWeb', description: 'bpPresetWebDesc' },
  landing: { icon: Megaphone, title: 'bpPresetLanding', description: 'bpPresetLandingDesc' },
  api: { icon: Server, title: 'bpPresetApi', description: 'bpPresetApiDesc' },
  'agent-cli': { icon: SquareTerminal, title: 'bpPresetCli', description: 'bpPresetCliDesc' },
  'store-dashboard': { icon: Globe, title: 'bpPresetWeb', description: 'bpPresetWebDesc' },
  portfolio: { icon: Globe, title: 'bpPresetWeb', description: 'bpPresetWebDesc' },
};

interface BlueprintStartProps {
  onStart: (presetId: string) => void;
}

export const BlueprintStart: React.FC<BlueprintStartProps> = ({ onStart }) => {
  const { t } = useSettings();

  return (
    <section aria-labelledby="bp-start-heading" className="space-y-5">
      <div className="space-y-1.5">
        <h2 id="bp-start-heading" className="text-2xl font-bold tracking-tight text-ink">
          {t('bpStartHeading')}
        </h2>
        <p className="text-base leading-relaxed text-ink-muted">{t('bpStartDesc')}</p>
      </div>

      <Card padding="none" className="overflow-hidden">
        <ul className="grid gap-px bg-hairline sm:grid-cols-2">
          {BLUEPRINT_PRESETS.map(({ id }) => {
            const { icon: Icon, title, description } = PRESET_META[id];
            return (
              <li key={id} className="bg-surface">
                <button
                  type="button"
                  onClick={() => onStart(id)}
                  className={`group flex h-full w-full items-center gap-4 p-5 text-left -outline-offset-2 sm:p-6 ${pressClass}`}
                >
                  <Icon className="size-6 shrink-0 text-ink-muted transition-colors group-hover:text-ink" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-ink">{t(title)}</span>
                    <span className="block text-sm leading-relaxed text-ink-muted">{t(description)}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Button variant="outline" onClick={() => onStart('blank')} className={buttonPressClass}>
        {t('bpStartBlank')}
      </Button>
    </section>
  );
};
