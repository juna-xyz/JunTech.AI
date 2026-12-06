import React, { useState, useMemo, useEffect } from 'react';
import { analyzeMessageLocally } from '../../../services/analyzer/heuristicEngine';
import { TEASER_PRESETS, TeaserPreset } from './dashboardData';
import { TeaserPreviewCard } from './TeaserPreviewCard';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Search, ArrowRight, Lock, RotateCcw, CheckCircle2 } from 'lucide-react';

interface QuickScannerTeaserProps {
  onOpenInAnalyzer: (text: string) => void;
}

export const QuickScannerTeaser: React.FC<QuickScannerTeaserProps> = ({ onOpenInAnalyzer }) => {
  const { t, language } = useSettings();
  const [selectedPresetId, setSelectedPresetId] = useState<string>(TEASER_PRESETS[0].id);
  const [inputText, setInputText] = useState<string>(
    language === 'en' ? TEASER_PRESETS[0].textEn : TEASER_PRESETS[0].textId
  );
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  const currentPreset = useMemo(
    () => TEASER_PRESETS.find((p) => p.id === selectedPresetId) || TEASER_PRESETS[0],
    [selectedPresetId]
  );

  useEffect(() => {
    if (!isCustomMode) {
      setInputText(language === 'en' ? currentPreset.textEn : currentPreset.textId);
    }
  }, [language, isCustomMode, currentPreset]);

  const liveReport = useMemo(() => {
    if (inputText.trim().length < 5) return null;
    return analyzeMessageLocally(inputText, language);
  }, [inputText, language]);

  const handleSelectPreset = (preset: TeaserPreset) => {
    setSelectedPresetId(preset.id);
    setInputText(language === 'en' ? preset.textEn : preset.textId);
    setIsCustomMode(false);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value.slice(0, 1000));
    setIsCustomMode(true);
  };

  const handleResetToPreset = () => {
    setInputText(language === 'en' ? currentPreset.textEn : currentPreset.textId);
    setIsCustomMode(false);
  };

  const senderLabel = isCustomMode
    ? '+62 8XX-XXXX-XXXX'
    : language === 'en'
      ? currentPreset.senderEn
      : currentPreset.senderId;

  const timeLabel = isCustomMode
    ? language === 'en'
      ? 'Just now'
      : 'Baru saja'
    : language === 'en'
      ? currentPreset.timestampEn
      : currentPreset.timestampId;

  return (
    <section className="space-y-6 pt-8 border-t border-hairline" id="analisis-teaser">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-badge bg-cyan-soft border border-cyan-border text-cyan text-[11px] font-bold tracking-wider">
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('teaserBadge')}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            {t('teaserHeading')}
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed">{t('teaserDesc')}</p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-ink-secondary bg-surface px-3 py-2 rounded-control border border-hairline shadow-subtle shrink-0">
          <Lock className="w-3.5 h-3.5 text-cyan shrink-0" aria-hidden="true" />
          <span>{t('clientSideNotice')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
              {t('presetLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {TEASER_PRESETS.map((preset) => {
                const isActive = !isCustomMode && selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    aria-pressed={isActive}
                    className={`min-h-[38px] text-xs px-3.5 py-1.5 rounded-control font-semibold transition-all border cursor-pointer focus-ring ${
                      isActive
                        ? 'bg-brand text-white border-brand-border shadow-subtle'
                        : 'bg-surface-muted hover:bg-surface-elevated text-ink-secondary border-hairline'
                    }`}
                  >
                    {language === 'en' ? preset.nameEn : preset.nameId}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="teaser-message-input" className="font-semibold text-ink">
                {t('inputLabel')}
              </label>
              {isCustomMode && (
                <button
                  type="button"
                  onClick={handleResetToPreset}
                  className="inline-flex items-center gap-1 text-cyan hover:underline cursor-pointer focus-ring rounded"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{t('backToSample')}</span>
                </button>
              )}
            </div>
            <textarea
              id="teaser-message-input"
              value={inputText}
              onChange={handleTextChange}
              rows={4}
              placeholder={t('inputPlaceholder')}
              className="w-full rounded-control border border-hairline-strong p-3.5 text-xs sm:text-sm text-ink bg-surface-muted placeholder:text-ink-subtle focus-ring transition-colors leading-relaxed resize-none"
            />
          </div>

          <div className="pt-2 border-t border-hairline flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="text-[11px] text-ink-muted flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan shrink-0" aria-hidden="true" />
              <span>{t('detectNotice')}</span>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => onOpenInAnalyzer(inputText)}
              className="w-full sm:w-auto shrink-0"
            >
              <span>{t('openFullAnalyzer')}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />
            </Button>
          </div>
        </Card>

        <TeaserPreviewCard
          inputText={inputText}
          senderLabel={senderLabel}
          timeLabel={timeLabel}
          liveReport={liveReport}
        />
      </div>
    </section>
  );
};
