import React from 'react';
import { UrlInspectionResult } from '../../../types';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { useSettings } from '../../../context/SettingsContext';
import { Link2, Lock, ShieldAlert, AlertTriangle, ShieldCheck } from 'lucide-react';

interface UrlInspectionCardProps {
  inspections: UrlInspectionResult[];
}

export const UrlInspectionCard: React.FC<UrlInspectionCardProps> = ({ inspections }) => {
  const { t } = useSettings();

  if (inspections.length === 0) {
    return null;
  }

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-hairline">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <h3 className="text-base font-semibold text-ink">
            {t('urlInspectorTitle')} ({inspections.length})
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Lock className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
          <span>{t('urlInspectorNoFetchNote')}</span>
        </span>
      </div>

      <div className="divide-y divide-hairline">
        {inspections.map((item) => (
          <div
            key={`${item.hostname}-${item.displayUrl}`}
            className="space-y-3 py-4 first:pt-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0 space-y-1 flex-1">
                <code className="block font-mono text-xs font-semibold text-ink break-all bg-surface px-2.5 py-1.5 rounded-badge border border-hairline">
                  {item.displayUrl}
                </code>
                <div className="flex items-center gap-2 flex-wrap text-xs text-ink-muted">
                  <span>
                    {t('urlHostLabel')}{' '}
                    <strong className="break-all text-ink-secondary">
                      {item.hostname || '-'}
                    </strong>
                  </span>
                  {item.isOfficialVerifiedDomain && item.matchedOfficialBrand && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-badge bg-risk-low-soft text-risk-low-ink border border-risk-low-border font-semibold">
                      <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                      <span>{item.matchedOfficialBrand}</span>
                    </span>
                  )}
                </div>
              </div>
              <Badge riskLevel={item.riskLevel} />
            </div>

            {item.matchedOfficialBrand && !item.isOfficialVerifiedDomain && (
              <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline text-xs text-ink-secondary">
                <span className="font-semibold text-ink">{t('urlOfficialRefLabel')} </span>
                <span className="font-mono font-semibold text-ink">{item.matchedOfficialBrand}</span>
              </div>
            )}

            {item.flags.length === 0 ? (
              <div className="p-2.5 rounded-badge bg-risk-low-soft border border-risk-low-border flex items-start gap-2 text-xs text-risk-low-ink">
                <ShieldCheck className="w-4 h-4 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">
                  {item.isOfficialVerifiedDomain
                    ? `${t('urlVerifiedBadge')} — ${item.matchedOfficialBrand}`
                    : t('urlCleanNote')}
                </span>
              </div>
            ) : (
              <ul className="divide-y divide-hairline">
                {item.flags.map((flag) => {
                  const isCrit = flag.severity === 'CRITICAL';
                  return (
                    <li
                      key={flag.type}
                      className="space-y-1 py-3 first:pt-0 last:pb-0 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        {isCrit ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-risk-high shrink-0" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-risk-medium shrink-0" aria-hidden="true" />
                        )}
                        <span
                          className={`font-bold ${
                            isCrit ? 'text-risk-high-ink' : 'text-risk-medium-ink'
                          }`}
                        >
                          {flag.label}
                        </span>
                      </div>
                      <p className="text-sm text-ink-secondary leading-relaxed">
                        {flag.detail}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
