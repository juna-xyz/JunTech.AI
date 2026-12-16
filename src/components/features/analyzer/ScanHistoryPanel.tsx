import React from 'react';
import { ScanHistoryEntry } from '../../../types';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { useSettings } from '../../../context/SettingsContext';
import { History, Trash2, Link2, MessageSquare, Image } from 'lucide-react';

interface ScanHistoryPanelProps {
  entries: ScanHistoryEntry[];
  historyEnabled: boolean;
  onSelectEntry: (entry: ScanHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const ScanHistoryPanel: React.FC<ScanHistoryPanelProps> = ({
  entries,
  historyEnabled,
  onSelectEntry,
  onDeleteEntry,
  onClearAll,
}) => {
  const { t } = useSettings();

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-hairline">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <h2 className="text-xs font-bold text-ink uppercase tracking-wider">
            {t('historyTitle')} ({entries.length})
          </h2>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] font-semibold text-ink-muted hover:text-risk-high-ink transition-colors cursor-pointer focus-ring rounded px-1.5 py-0.5"
          >
            {t('historyClearAll')}
          </button>
        )}
      </div>

      {!historyEnabled ? (
        <p className="text-xs text-ink-muted leading-relaxed">{t('historyDisabledNote')}</p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-ink-muted leading-relaxed">{t('historyEmpty')}</p>
      ) : (
        <ul className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center gap-2 rounded-control border border-hairline bg-surface-muted p-2 hover:border-hairline-strong transition-colors"
            >
              <button
                type="button"
                onClick={() => onSelectEntry(entry)}
                className="flex-1 min-w-0 text-left space-y-1 cursor-pointer focus-ring rounded p-1"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Badge riskLevel={entry.riskLevel} className="text-[10px] py-0.5 px-2" />
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-badge bg-surface border border-hairline text-ink-muted">
                      {entry.mode === 'url' ? (
                        <Link2 className="w-3 h-3 text-brand" aria-hidden="true" />
                      ) : entry.mode === 'screenshot' ? (
                        <Image className="w-3 h-3 text-accent" aria-hidden="true" />
                      ) : (
                        <MessageSquare className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                      )}
                      <span>
                        {entry.mode === 'url'
                          ? 'URL'
                          : entry.mode === 'screenshot'
                            ? 'IMG'
                            : 'MSG'}
                      </span>
                    </span>
                  </div>
                  <span className="text-[10px] text-ink-subtle">{entry.analyzedAt}</span>
                </div>
                <p className="text-xs text-ink-secondary truncate">{entry.preview}</p>
              </button>

              <button
                type="button"
                onClick={() => onDeleteEntry(entry.id)}
                aria-label={t('historyDeleteItem')}
                title={t('historyDeleteItem')}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-badge text-ink-muted hover:text-risk-high-ink hover:bg-surface-elevated transition-colors cursor-pointer focus-ring shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
