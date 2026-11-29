import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Ban,
  Building2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Phone,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import { AnalysisResult, DamagedItem } from '../types/flood';

type SafetyCategoryKey = 'all' | 'structures' | 'electrical' | 'mould';

interface FloodSafetyGuideProps {
  copy: CopyBundle;
  analysis: AnalysisResult;
}

export function FloodSafetyGuide({ copy, analysis }: FloodSafetyGuideProps) {
  const [selectedCategory, setSelectedCategory] = useState<SafetyCategoryKey>('all');
  const [isExpanded, setIsExpanded] = useState(true);

  const matchedItems = useMemo(() => {
    const byName = (items: DamagedItem[]) =>
      Array.from(new Set(items.map((item) => item.name.trim()).filter(Boolean)));

    const structureItems = byName(
      analysis.items.filter((item) => item.category === 'Structure'),
    );
    const electricalItems = byName(
      analysis.items.filter(
        (item) =>
          item.category === 'Electrical appliance' || item.category === 'Electronics',
      ),
    );
    const mouldItems = byName(
      analysis.items.filter(
        (item) => item.category === 'Furniture' || item.category === 'Personal items',
      ),
    );

    return {
      structures: structureItems,
      electrical: electricalItems,
      mould: mouldItems,
    };
  }, [analysis.items]);

  const contextParts = useMemo(() => {
    const parts: string[] = [];
    if (matchedItems.structures.length > 0) {
      parts.push(
        `${copy.safetyGuide.filterStructures}: ${matchedItems.structures.length}`,
      );
    }
    if (matchedItems.electrical.length > 0) {
      parts.push(
        `${copy.safetyGuide.filterElectrical}: ${matchedItems.electrical.length}`,
      );
    }
    if (matchedItems.mould.length > 0) {
      parts.push(`${copy.safetyGuide.filterMould}: ${matchedItems.mould.length}`);
    }
    if (analysis.waterLine.heightCm !== null && analysis.waterLine.heightCm > 0) {
      parts.push(copy.safetyGuide.waterLineChip(analysis.waterLine.heightCm));
    }
    return parts;
  }, [
    analysis.waterLine.heightCm,
    copy.safetyGuide,
    matchedItems.electrical.length,
    matchedItems.mould.length,
    matchedItems.structures.length,
  ]);

  const sections = useMemo(
    () => [
      {
        key: 'structures' as const,
        icon: Building2,
        accentColor: 'text-[#0E1A1F]',
        data: copy.safetyGuide.categories.structures,
        items: matchedItems.structures,
      },
      {
        key: 'electrical' as const,
        icon: Zap,
        accentColor: 'text-[#B7791F]',
        data: copy.safetyGuide.categories.electrical,
        items: matchedItems.electrical,
      },
      {
        key: 'mould' as const,
        icon: Droplets,
        accentColor: 'text-[#1F7A8C]',
        data: copy.safetyGuide.categories.mould,
        items: matchedItems.mould,
      },
    ],
    [copy.safetyGuide.categories, matchedItems],
  );

  const tabs: Array<{ key: SafetyCategoryKey; label: string }> = [
    { key: 'all', label: copy.safetyGuide.filterAll },
    { key: 'structures', label: copy.safetyGuide.filterStructures },
    { key: 'electrical', label: copy.safetyGuide.filterElectrical },
    { key: 'mould', label: copy.safetyGuide.filterMould },
  ];

  return (
    <section
      aria-labelledby="flood-safety-guide-heading"
      className="glass fr-fade-up fr-print-doc bg-[#FFFFFF]/82 p-5 sm:p-7 space-y-4"
    >
      <div className="hidden print:block pt-4 border-t border-[#0E1A1F]/20" aria-hidden="true" />
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#0E1A1F]/10">
        <div className="min-w-0 space-y-1">
          <h2
            id="flood-safety-guide-heading"
            className="text-[20px] font-medium text-[#0E1A1F] leading-snug inline-flex items-center gap-2"
          >
            <ShieldCheck
              className="w-5 h-5 text-[#1F7A8C] shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{copy.safetyGuide.title}</span>
          </h2>
          <p className="text-[14px] text-[#3A4C54] leading-relaxed">
            {copy.safetyGuide.subtitle}
          </p>
          {contextParts.length > 0 && (
            <p className="text-[13px] font-medium text-[#1F7A8C] fr-tabular">
              {copy.safetyGuide.tailoredPrefix}: {contextParts.join(' · ')}
            </p>
          )}
        </div>

        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((prev) => !prev)}
          className="fr-print-hidden fr-pressable min-h-[40px] px-3 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] text-[14px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.safetyGuide.hideBtn}</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.safetyGuide.showBtn}</span>
            </>
          )}
        </button>
      </div>

      <div className={`fr-collapsible-body space-y-4 ${isExpanded ? 'block' : 'hidden'}`}>
        {/* Detected hazards from photo scan when present */}
        {analysis.safetyHazards.length > 0 && (
          <div className="fr-print-avoid-break fr-print-card rounded-[18px] bg-[#C23B3B]/8 border border-[#C23B3B]/20 p-4 space-y-2.5">
            <h3 className="text-[15px] font-medium text-[#C23B3B] inline-flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>{copy.safetyGuide.scannedHazardsTitle}</span>
            </h3>
            <ul className="divide-y divide-[#C23B3B]/15">
              {analysis.safetyHazards.map((item, idx) => {
                const isCritical = item.severity === 'Critical';
                return (
                  <li key={`${item.hazard}-${idx}`} className="py-2 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[13px] font-medium ${
                          isCritical ? 'text-[#C23B3B]' : 'text-[#B7791F]'
                        }`}
                      >
                        {isCritical ? (
                          <AlertOctagon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                        )}
                        <span>
                          {isCritical
                            ? copy.review.hazardCriticalLabel
                            : copy.review.hazardWarningLabel}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-[#3A4C54]">
                        ·
                      </span>
                      <span className="text-[15px] font-medium text-[#0E1A1F]">
                        {item.hazard}
                      </span>
                    </div>
                    <p className="text-[14px] text-[#3A4C54] leading-snug">
                      {copy.review.hazardActionPrefix} {item.action}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Interactive topic filter bar */}
        <div
          role="tablist"
          aria-label={copy.safetyGuide.title}
          className="fr-print-hidden flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {tabs.map((tab) => {
            const active = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab.key)}
                className={`fr-pressable min-h-[40px] px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                    : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Actionable guidance blocks */}
        <div className="space-y-3.5">
          {sections.map((section) => {
            const Icon = section.icon;
            const visibleOnScreen =
              selectedCategory === 'all' || selectedCategory === section.key;

            return (
              <article
                key={section.key}
                className={`fr-print-avoid-break fr-print-card rounded-[20px] bg-white/65 border border-white/90 p-4 sm:p-5 space-y-3 ${
                  visibleOnScreen ? 'block' : 'hidden print:block'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#0E1A1F]/10">
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-medium text-[#0E1A1F] inline-flex items-center gap-2 leading-snug">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${section.accentColor}`}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span>{section.data.title}</span>
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#3A4C54]">
                      {section.data.subtitle}
                    </p>
                  </div>
                  <span className="text-[13px] font-medium text-[#3A4C54] fr-tabular shrink-0">
                    {section.data.timing}
                  </span>
                </div>

                {section.items.length > 0 && (
                  <p className="text-[13px] text-[#1F7A8C] leading-snug">
                    <span className="font-medium">{copy.safetyGuide.matchedItemsLabel}:</span>{' '}
                    <span className="text-[#0E1A1F]">
                      {section.items.slice(0, 5).join(', ')}
                      {section.items.length > 5 ? ` +${section.items.length - 5}` : ''}
                    </span>
                  </p>
                )}

                <ol className="space-y-2.5">
                  {section.data.steps.map((step, stepIdx) => (
                    <li key={stepIdx} className="flex items-start gap-2.5 text-[15px] text-[#0E1A1F] leading-[1.5]">
                      <span className="text-[14px] font-medium text-[#1F7A8C] fr-tabular shrink-0 mt-0.5">
                        {stepIdx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="pt-2.5 border-t border-[#0E1A1F]/10 flex items-start gap-2 text-[14px] leading-[1.5]">
                  <Ban
                    className="w-4 h-4 text-[#C23B3B] shrink-0 mt-0.5"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <p className="text-[#0E1A1F]">
                    <span className="font-medium text-[#C23B3B]">
                      {copy.safetyGuide.neverDoLabel}:
                    </span>{' '}
                    {section.data.avoid}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Malaysian emergency & utility hotlines strip */}
        <div className="fr-print-avoid-break pt-2 border-t border-[#0E1A1F]/10 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#3A4C54]">
          <span className="font-medium text-[#0E1A1F] inline-flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#1F7A8C] shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>{copy.safetyGuide.emergencyHeading}</span>
          </span>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 fr-tabular">
            <a
              href="tel:999"
              className="text-[#0E1A1F] font-medium hover:underline print:no-underline"
            >
              {copy.safetyGuide.emergency999}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="tel:15454"
              className="text-[#0E1A1F] font-medium hover:underline print:no-underline"
            >
              {copy.safetyGuide.emergencyTnb}
            </a>
            <span aria-hidden="true">·</span>
            <span>{copy.safetyGuide.emergencyGas}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
