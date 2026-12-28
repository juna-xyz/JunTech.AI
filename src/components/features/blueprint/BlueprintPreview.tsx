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
import { downloadMarkdown } from '../../../services/blueprint/output';
import { copyText } from '../../../services/clipboard';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { BlockView, Inline } from './BlueprintBlocks';
import { Choice, GlossaryTerms, Tabs } from './BlueprintFields';
import { BlueprintSummaryBento, type BlueprintPart } from './BlueprintSummaryBento';

const FEEDBACK_MS = 1500;
const TABS = ['summary', 'blueprint', 'prompt'] as const;

type ResultTab = (typeof TABS)[number];
type Feedback = 'copied' | 'copyFailed' | 'downloaded' | 'downloadFailed';

interface BlueprintPreviewProps {
  draft: BlueprintState;
  onLangChange: (lang: BlueprintState['outputLang']) => void;
  onOpenPart: (part: BlueprintPart) => void;
}

export const BlueprintPreview: React.FC<BlueprintPreviewProps> = ({ draft, onLangChange, onOpenPart }) => {
  const { t, language } = useSettings();
  const [tab, setTab] = useState<ResultTab>('summary');
  const [view, setView] = useState<'clean' | 'raw'>('clean');
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const blocks = useMemo(() => compile(draft), [draft]);
  const markdown = useMemo(() => toMarkdown(blocks), [blocks]);
  const prompt = useMemo(() => buildPrompt(draft), [draft]);
  const fileName = getFileName(draft.projectName);
  const tokens = estimateTokens(markdown);
  const isLarge = tokens > TOKEN_WARNING_LIMIT;
  const formatTokens = (key: 'bpTokens' | 'bpTokensHigh') =>
    t(key).replace('{count}', tokens.toLocaleString(language === 'id' ? 'id-ID' : 'en-US'));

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

  const downloadButton = (
    <Button
      key="download"
      variant={tab === 'prompt' ? 'outline' : 'primary'}
      onClick={() => setFeedback(downloadMarkdown(fileName, markdown) ? 'downloaded' : 'downloadFailed')}
      className="gap-2"
    >
      <Download className="size-4 shrink-0" aria-hidden="true" />
      {t('bpDownload')}
    </Button>
  );
  const CopyIcon = feedback === 'copied' ? Check : Copy;
  const copyButton = (
    <Button
      key="copy"
      variant={tab === 'prompt' ? 'primary' : 'outline'}
      onClick={() => void copyText(tab === 'blueprint' ? markdown : prompt).then((ok) => setFeedback(ok ? 'copied' : 'copyFailed'))}
      className="gap-2"
    >
      <CopyIcon className="size-4 shrink-0" aria-hidden="true" />
      {t(feedback === 'copied' ? 'bpCopied' : tab === 'blueprint' ? 'bpCopyBlueprint' : 'bpCopyPrompt')}
    </Button>
  );

  return (
    <Card padding="none" className="min-w-0">
      <h2 className="sr-only">{t('bpResult')}</h2>
      <div className="space-y-3 border-b border-hairline p-4 sm:p-5">
        <Tabs
          label={t('bpResultKind')}
          idPrefix="bp-result"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'summary', label: t('bpTabSummary') },
            { id: 'blueprint', label: t('bpTabBlueprint') },
            { id: 'prompt', label: t('bpTabPrompt') },
          ]}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm tabular-nums text-ink-muted">{formatTokens('bpTokens')}</p>
          <div className="flex flex-wrap gap-3">
            {tab !== 'summary' && (
              <Choice
                label={t('bpViewLabel')}
                value={view}
                onChange={setView}
                className="whitespace-nowrap"
                options={[
                  { id: 'clean', label: t('bpViewClean') },
                  { id: 'raw', label: t('bpViewRaw') },
                ]}
              />
            )}
            <Choice
              label={t('bpOutputLang')}
              value={draft.outputLang}
              onChange={onLangChange}
              options={[{ id: 'id', label: 'ID' }, { id: 'en', label: 'EN' }]}
            />
          </div>
        </div>
        {isLarge && (
          <Badge variant="medium" className="tabular-nums">
            {formatTokens('bpTokensHigh')}
          </Badge>
        )}
      </div>

      {TABS.map((id) => (
        <div
          key={id}
          id={`bp-result-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`bp-result-tab-${id}`}
          tabIndex={id === 'summary' ? undefined : 0}
          hidden={tab !== id}
          className={
            id === 'summary'
              ? 'p-4 sm:p-5'
              : 'max-h-[32rem] overflow-y-auto p-5 text-sm leading-relaxed text-ink-secondary -outline-offset-2 sm:p-6 lg:max-h-[max(18rem,calc(100dvh-27rem))]'
          }
        >
          {tab === id && id === 'summary' && (
            <BlueprintSummaryBento draft={draft} tokenLabel={formatTokens('bpTokens')} onOpen={onOpenPart} />
          )}
          {tab === id && id !== 'summary' && view === 'raw' && (
            <pre className="whitespace-pre-wrap font-mono text-[13px] [overflow-wrap:anywhere]">
              {id === 'blueprint' ? markdown : prompt}
            </pre>
          )}
          {tab === id && id === 'blueprint' && view === 'clean' && (
            <div className="space-y-2.5">
              {blocks.map((block, index) => (
                <BlockView key={index} block={block} />
              ))}
            </div>
          )}
          {tab === id && id === 'prompt' && view === 'clean' && (
            <p className="whitespace-pre-line break-words">
              <Inline text={prompt} />
            </p>
          )}
        </div>
      ))}

      <div className="space-y-4 border-t border-hairline p-4 sm:p-5">
        {(!draft.projectName.trim() || !draft.idea.trim()) && (
          <p className="text-sm leading-relaxed text-ink-muted">{t('bpMissing')}</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">{tab === 'prompt' ? [copyButton, downloadButton] : [downloadButton, copyButton]}</div>
        <div role="status" className={isError ? '' : 'sr-only'}>
          {feedback && (
            <p className="flex gap-2 text-sm leading-relaxed text-risk-high-ink">
              {isError && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
              {statusText[feedback]}
            </p>
          )}
        </div>
        {tab !== 'blueprint' && (
          <div className="border-t border-hairline pt-4">
            <h3 className="text-sm font-semibold text-ink">{t('bpHowTitle')}</h3>
            <ol className="mt-2 grid gap-2 text-sm text-ink-secondary sm:grid-cols-3 sm:gap-4">
              {(['bpHow1', 'bpHow2', 'bpHow3'] as const).map((key, index) => (
                <li key={key} className="flex gap-2">
                  <span className="font-display font-extrabold tabular-nums text-accent" aria-hidden="true">
                    {index + 1}
                  </span>
                  {t(key)}
                </li>
              ))}
            </ol>
            <GlossaryTerms terms={[{ term: 'PRD', definition: t('bpGlossaryPrd') }]} />
          </div>
        )}
      </div>
    </Card>
  );
};
