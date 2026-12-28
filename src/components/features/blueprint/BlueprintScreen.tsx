import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, KeyRound, Plus } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { useBlueprintDraft } from '../../../hooks/useBlueprintDraft';
import { loadKeys } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { BlueprintEditor } from './BlueprintEditor';
import { buttonPressClass, Tabs } from './BlueprintFields';
import { BlueprintKeysDialog } from './BlueprintKeysDialog';
import { BlueprintPreview } from './BlueprintPreview';
import { BlueprintRecent } from './BlueprintRecent';
import { BlueprintStart } from './BlueprintStart';

type Pane = 'edit' | 'result';

const headerButtonClass = `gap-2 max-sm:gap-1.5 max-sm:px-3 ${buttonPressClass}`;

interface BlueprintScreenProps {
  initialProject: BlueprintState | null;
  onConsumeInitialProject: () => void;
}

const BlueprintScreen: React.FC<BlueprintScreenProps> = ({ initialProject, onConsumeInitialProject }) => {
  const { t, language } = useSettings();
  const { draft, saveFailed, update, start, open, close } = useBlueprintDraft(initialProject);
  const [keys, setKeys] = useState(loadKeys);
  const [isKeysOpen, setIsKeysOpen] = useState(false);
  const [pane, setPane] = useState<Pane>('edit');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownProject = useRef(draft?.id);

  useEffect(() => {
    if (initialProject) onConsumeInitialProject();
  }, [initialProject, onConsumeInitialProject]);

  // Switching projects replaces the page content, so focus and scroll restart from the heading
  useEffect(() => {
    if (shownProject.current === draft?.id) return;
    shownProject.current = draft?.id;
    setPane('edit');
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [draft?.id]);

  const showResult = () => {
    setPane('result');
    window.scrollTo({ top: 0 });
    document.getElementById('bp-pane-tab-result')?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-3">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-balance text-3xl font-extrabold tracking-tight text-ink outline-none sm:text-4xl"
          >
            {t('bpHeading')}
          </h1>
          <p className="max-w-[70ch] text-base leading-relaxed text-ink-muted">{t('bpDesc')}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <BlueprintRecent currentId={draft?.id} onOpen={open} />
          <Button
            id="bp-keys-button"
            variant="outline"
            onClick={() => setIsKeysOpen(true)}
            aria-haspopup="dialog"
            className={headerButtonClass}
          >
            <KeyRound className="size-4 shrink-0" aria-hidden="true" />
            {t('bpKeysButton')}
          </Button>
          {draft && (
            <Button variant="outline" onClick={close} className={headerButtonClass}>
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              {t('bpNewProject')}
            </Button>
          )}
        </div>
      </header>

      {draft ? (
        <div className="space-y-5">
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
                key={draft.id}
                draft={draft}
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
              className={`min-w-0 lg:sticky lg:top-20 lg:col-span-7 ${pane === 'result' ? '' : 'max-lg:hidden'}`}
            >
              <BlueprintPreview draft={draft} onLangChange={(outputLang) => update({ outputLang })} />
            </div>
          </div>
        </div>
      ) : (
        <BlueprintStart onStart={(presetId) => start(presetId, language)} />
      )}

      <BlueprintKeysDialog
        isOpen={isKeysOpen}
        keys={keys}
        onChange={setKeys}
        onClose={() => setIsKeysOpen(false)}
      />
    </div>
  );
};

export default BlueprintScreen;
