import React from 'react';
import type { MerchantNameMatchResult, ParsedQrisData } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import {
  Store,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Building2,
  Tag,
  Banknote,
  CheckCircle2,
  SearchCheck,
} from 'lucide-react';

interface QrisMerchantAnatomyCardProps {
  qris: ParsedQrisData;
  expectedStoreName: string;
  onExpectedStoreNameChange: (value: string) => void;
  merchantMatch: MerchantNameMatchResult | null;
}

const CRITERIA_LABELS: Record<string, { id: string; en: string }> = {
  UMI: { id: 'UMI (Usaha Mikro)', en: 'UMI (Micro Business)' },
  UKE: { id: 'UKE (Usaha Kecil)', en: 'UKE (Small Business)' },
  UME: { id: 'UME (Usaha Menengah)', en: 'UME (Medium Business)' },
  UBE: { id: 'UBE (Usaha Besar)', en: 'UBE (Large Enterprise)' },
  URE: { id: 'URE (Reguler / Perorangan)', en: 'URE (Regular / Individual)' },
};

export const QrisMerchantAnatomyCard: React.FC<QrisMerchantAnatomyCardProps> = ({
  qris,
  expectedStoreName,
  onExpectedStoreNameChange,
  merchantMatch,
}) => {
  const { t, language } = useSettings();
  const isEn = language === 'en';

  const initiationLabel =
    qris.initiationMethod === 'STATIC'
      ? t('qrisTypeStatic')
      : qris.initiationMethod === 'DYNAMIC'
        ? t('qrisTypeDynamic')
        : t('qrisTypeUnknown');

  const acquirerDisplay =
    qris.acquirers.length > 0
      ? qris.acquirers.map((a) => a.acquirerName).join(', ')
      : '-';

  const criteriaEntry = qris.criteria ? CRITERIA_LABELS[qris.criteria] : undefined;
  const criteriaDisplay = criteriaEntry
    ? isEn
      ? criteriaEntry.en
      : criteriaEntry.id
    : qris.criteria || '-';

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-hairline">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
            {t('qrisAnatomyTitle')}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-badge bg-surface-muted border border-hairline text-ink-secondary">
            {initiationLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-badge border ${
              qris.crcValid
                ? 'bg-risk-low-soft text-risk-low-ink border-risk-low-border'
                : 'bg-risk-high-soft text-risk-high-ink border-risk-high-border'
            }`}
          >
            {qris.crcValid ? (
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{qris.crcValid ? t('qrisCrcValid') : t('qrisCrcInvalid')}</span>
          </span>
        </div>
      </div>

      {/* Hero Merchant Readout */}
      <div className="p-4 rounded-control bg-surface-muted border border-hairline-strong space-y-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
          {t('qrisMerchantNameLabel')}
        </span>
        <p className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight break-words">
          {qris.merchantName || '—'}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
            <span>
              {t('qrisMerchantCityLabel')}: <strong className="text-ink">{qris.merchantCity || '-'}</strong>
            </span>
          </span>
          {qris.transactionAmountFormatted && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-badge bg-risk-medium-soft text-risk-medium-ink border border-risk-medium-border font-semibold">
              <Banknote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{qris.transactionAmountFormatted}</span>
            </span>
          )}
        </div>
      </div>

      {/* Physical Store Name Cross-Check */}
      <div className="p-3.5 rounded-control border border-hairline bg-surface space-y-2.5">
        <label
          htmlFor="qris-store-match-input"
          className="flex items-center gap-1.5 text-xs font-bold text-ink"
        >
          <SearchCheck className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <span>{t('qrisStoreCheckLabel')}</span>
        </label>
        <input
          id="qris-store-match-input"
          type="text"
          value={expectedStoreName}
          onChange={(e) => onExpectedStoreNameChange(e.target.value)}
          placeholder={t('qrisStoreCheckPlaceholder')}
          className="w-full min-h-[40px] rounded-control border border-hairline bg-surface-muted px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus-ring"
        />
        <p className="text-[11px] text-ink-muted">{t('qrisStoreCheckHint')}</p>

        {merchantMatch && merchantMatch.status !== 'NONE' && (
          <div
            className={`p-3 rounded-badge border flex items-start gap-2.5 text-xs ${
              merchantMatch.status === 'MATCH'
                ? 'bg-risk-low-soft border-risk-low-border text-risk-low-ink'
                : merchantMatch.status === 'PARTIAL'
                  ? 'bg-risk-medium-soft border-risk-medium-border text-risk-medium-ink'
                  : 'bg-risk-high-soft border-risk-high-border text-risk-high-ink'
            }`}
          >
            {merchantMatch.status === 'MATCH' ? (
              <CheckCircle2 className="w-4 h-4 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
            ) : merchantMatch.status === 'PARTIAL' ? (
              <AlertTriangle className="w-4 h-4 text-risk-medium shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="space-y-0.5">
              <p className="font-bold">{merchantMatch.headline}</p>
              <p className="text-[11px] leading-relaxed opacity-90">{merchantMatch.explanation}</p>
            </div>
          </div>
        )}
      </div>

      {/* Structured EMVCo Metadata Grid */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline">
          <dt className="text-[11px] text-ink-muted flex items-center gap-1">
            <Building2 className="w-3 h-3 text-brand" aria-hidden="true" />
            <span>{t('qrisAcquirerLabel')}</span>
          </dt>
          <dd className="font-semibold text-ink mt-0.5 break-words">{acquirerDisplay}</dd>
        </div>
        <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline">
          <dt className="text-[11px] text-ink-muted flex items-center gap-1">
            <Tag className="w-3 h-3 text-brand" aria-hidden="true" />
            <span>{t('qrisCategoryLabel')}</span>
          </dt>
          <dd className="font-semibold text-ink mt-0.5">
            {isEn ? qris.mccLabelEn : qris.mccLabelId} ({qris.mcc})
          </dd>
        </div>
        <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline">
          <dt className="text-[11px] text-ink-muted">{t('qrisCriteriaLabel')}</dt>
          <dd className="font-semibold text-ink mt-0.5">{criteriaDisplay}</dd>
        </div>
        <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline">
          <dt className="text-[11px] text-ink-muted">{t('qrisAmountLabel')}</dt>
          <dd className="font-semibold text-ink mt-0.5">
            {qris.transactionAmountFormatted || t('qrisAmountOpen')}
          </dd>
        </div>
        <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline">
          <dt className="text-[11px] text-ink-muted">{t('qrisCurrencyCountryLabel')}</dt>
          <dd className="font-semibold text-ink mt-0.5">
            {qris.currencyLabel} · {qris.countryCode || '-'}
          </dd>
        </div>
        {qris.nmid && (
          <div className="p-2.5 rounded-badge bg-surface-muted border border-hairline">
            <dt className="text-[11px] text-ink-muted">{t('qrisNmidLabel')}</dt>
            <dd className="font-mono text-[11px] font-semibold text-ink mt-0.5 break-all">
              {qris.nmid}
            </dd>
          </div>
        )}
      </dl>
    </Card>
  );
};
