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
  const { t, language } = useSettings();

  const list = (
    <ul className="divide-y divide-hairline max-h-72 overflow-y-auto pr-0.5">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center gap-2 py-2"
        >
          <button
            type="button"
            onClick={() => onSelectEntry(entry)}
            className="flex-1 min-w-0 text-left space-y-1 cursor-pointer focus-ring rounded p-1"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <Badge riskLevel={entry.riskLevel} className="text-[10px] py-0.5 px-2" />
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  {entry.mode === 'url' ? (
                    <Link2 className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                  ) : entry.mode === 'screenshot' ? (
                    <Image className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                  ) : (
                    <MessageSquare className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                  )}
                  <span className="sr-only">
                    {entry.mode === 'url'
                      ? 'URL'
                      : entry.mode === 'screenshot'
                        ? 'IMG'
                        : 'MSG'}
                  </span>
                </span>
              </div>
              <span className="text-xs text-ink-muted">{entry.analyzedAt}</span>
            </div>
            <p className="text-sm text-ink-secondary truncate">{entry.preview}</p>
          </button>
          <button
            type="button"
            onClick={() => onDeleteEntry(entry.id)}
            aria-label={t('historyDeleteItem')}
            title={t('historyDeleteItem')}
            className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-badge text-ink-muted hover:text-risk-high-ink hover:bg-surface-elevated transition-colors cursor-pointer focus-ring shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-hairline">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink">
            {t('historyTitle')} ({entries.length})
          </h2>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-10 text-xs font-semibold text-ink-muted hover:text-risk-high-ink transition-colors cursor-pointer focus-ring rounded px-2"
          >
            {t('historyClearAll')}
          </button>
        )}
      </div>

      {!historyEnabled && (
        <p className="text-sm text-ink-muted leading-relaxed">{t('historyDisabledNote')}</p>
      )}
      {historyEnabled && entries.length === 0 && (
        <p className="text-sm text-ink-muted leading-relaxed">{t('historyEmpty')}</p>
      )}
      {entries.length > 0 && (
        historyEnabled ? list : (
          <details>
            <summary className="min-h-10 rounded-badge py-2 text-sm font-semibold text-accent cursor-pointer focus-ring">
              {language === 'en' ? 'Show saved checks' : 'Tampilkan riwayat tersimpan'}
            </summary>
            {list}
          </details>
        )
      )}
    </Card>
  );
};
