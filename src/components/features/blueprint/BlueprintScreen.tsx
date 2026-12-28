import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, KeyRound } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { useBlueprintDraft } from '../../../hooks/useBlueprintDraft';
import { useBlueprintKeys } from '../../../hooks/useBlueprintKeys';
import { LIMITS } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { BlueprintEditor } from './BlueprintEditor';
import { Tabs } from './BlueprintFields';
import { BlueprintKeysDialog } from './BlueprintKeysDialog';
import { BlueprintPreview } from './BlueprintPreview';
import { BlueprintRecent } from './BlueprintRecent';
import { BlueprintStart } from './BlueprintStart';
import type { BlueprintPart } from './BlueprintSummaryBento';

type Pane = 'edit' | 'result';

/** Opens the part when it is collapsed, then moves focus to its first control. */
function focusPart(part: BlueprintPart) {
  const element = document.getElementById(`bp-part-${part}`);
  if (!element) return;
  if (element instanceof HTMLDetailsElement) element.open = true;
  element.scrollIntoView({ block: 'start' });
  element.querySelector<HTMLElement>('summary, textarea')?.focus({ preventScroll: true });
}

interface BlueprintScreenProps {
  initialProject: BlueprintState | null;
  onConsumeInitialProject: () => void;
}

const BlueprintScreen: React.FC<BlueprintScreenProps> = ({ initialProject, onConsumeInitialProject }) => {
  const { t } = useSettings();
  const { draft, saveFailed, update, open, close } = useBlueprintDraft(initialProject);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(draft !== null);
  const [keys, setKeys] = useBlueprintKeys();
  const [isKeysOpen, setIsKeysOpen] = useState(false);
  const [pane, setPane] = useState<Pane>('edit');
  const [requestedPart, setRequestedPart] = useState<BlueprintPart | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const project = isWorkspaceOpen ? draft : null;
  const screenKey = project?.id ?? 'start';
  const shownScreen = useRef(screenKey);

  useEffect(() => {
    if (initialProject) onConsumeInitialProject();
  }, [initialProject, onConsumeInitialProject]);

  // Switching screens replaces the page content, so focus and scroll restart from the heading
  useEffect(() => {
    if (shownScreen.current === screenKey) return;
    shownScreen.current = screenKey;
    setPane('edit');
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [screenKey]);

  // On phones the part only exists on screen after the edit pane is shown, so this waits for that render
  useEffect(() => {
    if (!requestedPart) return;
    focusPart(requestedPart);
    setRequestedPart(null);
  }, [requestedPart]);

  const openProject = (next: BlueprintState) => {
    open(next);
    setIsWorkspaceOpen(true);
  };

  const showResult = () => {
    setPane('result');
    window.scrollTo({ top: 0 });
    document.getElementById('bp-pane-tab-result')?.focus({ preventScroll: true });
  };

  const tools = (
    <>
      <BlueprintRecent currentId={draft?.id} onOpen={openProject} />
      <Button
        id="bp-keys-button"
        variant="outline"
        onClick={() => setIsKeysOpen(true)}
        aria-haspopup="dialog"
        className="gap-2 max-sm:gap-1.5 max-sm:px-3"
      >
        <KeyRound className="size-4 shrink-0" aria-hidden="true" />
        {t('bpKeysButton')}
      </Button>
    </>
  );

  return (
    <>
      {project ? (
        <div className="space-y-5">
          <h1 ref={headingRef} tabIndex={-1} className="sr-only">
            {t('bpWorkspace')}
          </h1>
          <div className="relative flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setIsWorkspaceOpen(false)} className="gap-2 max-sm:gap-1.5 max-sm:px-3">
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
              {t('bpBackToCatalog')}
            </Button>
            <input
              type="text"
              aria-label={t('bpName')}
              value={project.projectName}
              maxLength={LIMITS.shortText}
              autoComplete="off"
              placeholder={t('bpNamePlaceholder')}
              onChange={(event) => update({ projectName: event.target.value })}
              className="min-h-11 min-w-0 flex-1 basis-60 rounded-control border border-control-line bg-surface px-3.5 font-display text-xl font-bold tracking-tight text-ink placeholder:font-medium placeholder:text-ink-subtle max-sm:order-last max-sm:basis-full"
            />
            {tools}
          </div>

          <Tabs<Pane>
            label={t('bpPaneLabel')}
            idPrefix="bp-pane"
            value={pane}
            onChange={setPane}
            options={[
              { id: 'edit', label: t('bpPaneEdit') },
              { id: 'result', label: t('bpPaneResult') },
            ]}
            className="lg:hidden"
          />
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div
              id="bp-pane-panel-edit"
              role="tabpanel"
              aria-labelledby="bp-pane-tab-edit"
              className={`min-w-0 space-y-3 lg:col-span-5 ${pane === 'edit' ? '' : 'max-lg:hidden'}`}
            >
              <BlueprintEditor
                key={project.id}
                draft={project}
                keys={keys}
                onUpdate={update}
                onOpenKeys={() => setIsKeysOpen(true)}
                onShowResult={showResult}
              />
              <div role="status" className="text-sm leading-relaxed">
                {saveFailed ? (
                  <p className="flex gap-2 text-risk-medium-ink">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {t('bpSaveFailed')}
                  </p>
                ) : (
                  <p className="text-ink-muted">{t('bpSavedNote')}</p>
                )}
              </div>
            </div>
            <div
              id="bp-pane-panel-result"
              role="tabpanel"
              aria-labelledby="bp-pane-tab-result"
              className={`min-w-0 lg:sticky lg:top-24 lg:col-span-7 ${pane === 'result' ? '' : 'max-lg:hidden'}`}
            >
              <BlueprintPreview
                draft={project}
                onLangChange={(outputLang) => update({ outputLang })}
                onOpenPart={(part) => {
                  setPane('edit');
                  setRequestedPart(part);
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="relative flex flex-wrap justify-end gap-2">{tools}</div>
          <BlueprintStart
            headingRef={headingRef}
            draft={draft}
            onStart={openProject}
            onInstall={(base, patch) => (draft ? update(patch) : open({ ...base, ...patch }))}
            onContinue={() => setIsWorkspaceOpen(true)}
            onClose={close}
          />
        </>
      )}

      <BlueprintKeysDialog isOpen={isKeysOpen} keys={keys} onChange={setKeys} onClose={() => setIsKeysOpen(false)} />
    </>
  );
};

export default BlueprintScreen;
