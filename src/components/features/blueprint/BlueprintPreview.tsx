import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import {
  buildPrompt,
  compile,
  estimateTokens,
  getFileName,
  TOKEN_WARNING_LIMIT,
  toMarkdown,
} from '../../../services/blueprint/compiler';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { BlockView, Inline } from './BlueprintBlocks';
import { buttonPressClass, Choice, GlossaryTerms, Tabs } from './BlueprintFields';

const FEEDBACK_MS = 1500;

/** Same approach as downloadWarningCardPng, which already works under the production CSP. */
function downloadMarkdown(fileName: string, markdown: string): boolean {
  try {
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and pages without clipboard permission
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

type Feedback = 'copied' | 'copyFailed' | 'downloaded' | 'downloadFailed';

interface BlueprintPreviewProps {
  draft: BlueprintState;
  onLangChange: (lang: BlueprintState['outputLang']) => void;
}

export const BlueprintPreview: React.FC<BlueprintPreviewProps> = ({ draft, onLangChange }) => {
  const { t, language } = useSettings();
  const [tab, setTab] = useState<'blueprint' | 'prompt'>('blueprint');
  const [view, setView] = useState<'clean' | 'raw'>('clean');
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const blocks = useMemo(() => compile(draft), [draft]);
  const markdown = useMemo(() => toMarkdown(blocks), [blocks]);
  const prompt = useMemo(() => buildPrompt(draft), [draft]);
  const fileName = getFileName(draft.projectName);
  const text = tab === 'blueprint' ? markdown : prompt;
  const tokens = estimateTokens(text);
  const isLarge = tokens > TOKEN_WARNING_LIMIT;
  const tokenLabel = t(isLarge ? 'bpTokensHigh' : 'bpTokens').replace(
    '{count}',
    tokens.toLocaleString(language === 'id' ? 'id-ID' : 'en-US')
  );

  // Errors stay until the next action. They tell the user what to do instead.
  useEffect(() => {
    if (feedback !== 'copied' && feedback !== 'downloaded') return;
    const timer = setTimeout(() => setFeedback(null), FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  const statusText = {
    copied: t('bpCopied'),
    copyFailed: t('bpCopyFailed'),
    downloaded: t('bpDownloaded').replace('{file}', fileName),
    downloadFailed: t('bpDownloadFailed'),
  };
  const isError = feedback === 'copyFailed' || feedback === 'downloadFailed';

  return (
    <Card padding="none" className="min-w-0">
      <div className="space-y-3 border-b border-hairline p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <h2 className="text-xl font-bold tracking-tight text-ink">{t('bpResult')}</h2>
            {!isLarge && <p className="text-sm tabular-nums text-ink-muted">{tokenLabel}</p>}
          </div>
          <Choice
            label={t('bpOutputLang')}
            value={draft.outputLang}
            onChange={onLangChange}
            options={[{ id: 'id', label: 'ID' }, { id: 'en', label: 'EN' }]}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Tabs
            label={t('bpResultKind')}
            idPrefix="bp-result"
            value={tab}
            onChange={setTab}
            options={[
              { id: 'blueprint', label: t('bpTabBlueprint') },
              { id: 'prompt', label: t('bpTabPrompt') },
            ]}
          />
          <Choice
            label={t('bpViewLabel')}
            value={view}
            onChange={setView}
            options={[
              { id: 'clean', label: t('bpViewClean') },
              { id: 'raw', label: t('bpViewRaw') },
            ]}
          />
        </div>
        {isLarge && (
          <Badge variant="medium" className="tabular-nums">
            {tokenLabel}
          </Badge>
        )}
      </div>

      {(['blueprint', 'prompt'] as const).map((id) => (
        <div
          key={id}
          id={`bp-result-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`bp-result-tab-${id}`}
          tabIndex={0}
          hidden={tab !== id}
          className="max-h-[32rem] overflow-y-auto p-5 text-sm leading-relaxed text-ink-secondary -outline-offset-2 sm:p-6 lg:max-h-[max(18rem,calc(100dvh-30rem))]"
        >
          {tab === id &&
            (view === 'raw' ? (
              <pre className="whitespace-pre-wrap font-mono text-[13px] [overflow-wrap:anywhere]">{text}</pre>
            ) : id === 'blueprint' ? (
              <div className="space-y-2.5">
                {blocks.map((block, index) => (
                  <BlockView key={index} block={block} />
                ))}
              </div>
            ) : (
              <p className="whitespace-pre-line break-words">
                <Inline text={prompt} />
              </p>
            ))}
        </div>
      ))}

      <div className="space-y-4 border-t border-hairline p-5 sm:p-6">
        {(!draft.projectName.trim() || !draft.idea.trim()) && (
          <p className="text-sm leading-relaxed text-ink-muted">{t('bpMissing')}</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            onClick={() => setFeedback(downloadMarkdown(fileName, markdown) ? 'downloaded' : 'downloadFailed')}
            className={`gap-2 ${buttonPressClass}`}
          >
            <Download className="size-4 shrink-0" aria-hidden="true" />
            {t('bpDownload')}
          </Button>
          <Button
            variant="outline"
            onClick={() => void copyText(text).then((ok) => setFeedback(ok ? 'copied' : 'copyFailed'))}
            className={`gap-2 ${buttonPressClass}`}
          >
            {feedback === 'copied' ? (
              <Check className="size-4 shrink-0 text-risk-low-ink" aria-hidden="true" />
            ) : (
              <Copy className="size-4 shrink-0" aria-hidden="true" />
            )}
            {t(feedback === 'copied' ? 'bpCopied' : tab === 'blueprint' ? 'bpCopyBlueprint' : 'bpCopyPrompt')}
          </Button>
        </div>
        <div role="status" className={isError ? '' : 'sr-only'}>
          {feedback && (
            <p className="flex gap-2 text-sm leading-relaxed text-risk-high-ink">
              {isError && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
              {statusText[feedback]}
            </p>
          )}
        </div>
        <div className="border-t border-hairline pt-4">
          <h3 className="text-sm font-semibold text-ink">{t('bpHowTitle')}</h3>
          <ol className="mt-1.5 list-inside list-decimal gap-x-6 space-y-1 text-sm text-ink-muted sm:flex sm:flex-wrap sm:space-y-0">
            <li>{t('bpHow1')}</li>
            <li>{t('bpHow2')}</li>
            <li>{t('bpHow3')}</li>
          </ol>
          <GlossaryTerms terms={[{ term: 'PRD', definition: t('bpGlossaryPrd') }]} />
        </div>
      </div>
    </Card>
  );
};
