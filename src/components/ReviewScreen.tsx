import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardPlus,
  Droplets,
  Info,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { CopyBundle } from '../i18n/copy';
import {
  AnalysisResult,
  DamageLevel,
  DamagedItem,
  UploadedPhoto,
  normalizeBoundingBox,
} from '../types/flood';
import { CroppedItemThumbnail } from './CroppedItemThumbnail';
import { EvidencePhotoCarousel } from './EvidencePhotoCarousel';
import { ItemEditSheet } from './ItemEditSheet';
import { StepProgress } from './StepProgress';

interface ReviewScreenProps {
  copy: CopyBundle;
  photos: UploadedPhoto[];
  analysis: AnalysisResult | null;
  analysisRunId: number;
  isLoading: boolean;
  isBuildingClaim: boolean;
  error: string | null;
  onRetry: () => void;
  onBackToScan: () => void;
  onUpdateItems: (items: DamagedItem[]) => void;
  onBuildClaimPack: () => void;
}

function formatNumber(amount: number): string {
  return amount.toLocaleString('en-MY');
}

export function ReviewScreen({
  copy,
  photos,
  analysis,
  analysisRunId,
  isLoading,
  isBuildingClaim,
  error,
  onRetry,
  onBackToScan,
  onUpdateItems,
  onBuildClaimPack,
}: ReviewScreenProps) {
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [editingItem, setEditingItem] = useState<DamagedItem | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [activeRoomTab, setActiveRoomTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isSweepActive, setIsSweepActive] = useState(false);
  const [revealedItemIds, setRevealedItemIds] = useState<Set<string>>(() => new Set());
  const [isRevealComplete, setIsRevealComplete] = useState(true);
  const [animatedTotals, setAnimatedTotals] = useState<{ min: number; max: number } | null>(null);

  const lastRevealedRunRef = useRef<number>(0);
  const toast = useToast();

  useEffect(() => {
    if (!isLoading) {
      setLoadingMsgIndex(0);
      return;
    }

    const timer = window.setInterval(() => {
      setLoadingMsgIndex((prev) => (prev + 1) % copy.review.loadingMessages.length);
    }, 2400);

    return () => window.clearInterval(timer);
  }, [isLoading, copy.review.loadingMessages.length]);

  useEffect(() => {
    if (isLoading || !analysis || analysisRunId === 0) {
      return;
    }

    if (lastRevealedRunRef.current === analysisRunId) {
      return;
    }
    lastRevealedRunRef.current = analysisRunId;

    const targetMin = analysis.items.reduce((sum, it) => sum + it.estimatedMinRM, 0);
    const targetMax = analysis.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
    const boxItems = analysis.items.filter(
      (it) =>
        it.photoIndex !== null &&
        it.photoIndex >= 0 &&
        it.photoIndex < photos.length &&
        normalizeBoundingBox(it.boundingBox) !== null,
    );

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsSweepActive(false);
      setRevealedItemIds(new Set(boxItems.map((it) => it.id)));
      setIsRevealComplete(true);
      setAnimatedTotals(null);
      return;
    }

    setIsRevealComplete(false);
    setIsSweepActive(true);
    setRevealedItemIds(new Set());
    setAnimatedTotals({ min: 0, max: 0 });

    const timers: number[] = [];
    let rafId = 0;

    const sweepDurationMs = 650;
    const stepIntervalMs = 150;
    const countUpDurationMs = Math.max(450, boxItems.length * stepIntervalMs);

    const sweepTimer = window.setTimeout(() => {
      setIsSweepActive(false);

      const startTime = performance.now();
      const tickCountUp = (now: number) => {
        const progress = Math.min(1, (now - startTime) / countUpDurationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedTotals({
          min: Math.round(targetMin * eased),
          max: Math.round(targetMax * eased),
        });
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tickCountUp);
        } else {
          setAnimatedTotals(null);
        }
      };
      rafId = window.requestAnimationFrame(tickCountUp);

      if (boxItems.length === 0) {
        const doneTimer = window.setTimeout(() => {
          setIsRevealComplete(true);
          setAnimatedTotals(null);
        }, countUpDurationMs);
        timers.push(doneTimer);
        return;
      }

      boxItems.forEach((item, index) => {
        const boxTimer = window.setTimeout(() => {
          setRevealedItemIds((prev) => {
            const next = new Set(prev);
            next.add(item.id);
            return next;
          });
        }, index * stepIntervalMs);
        timers.push(boxTimer);
      });

      const finishTimer = window.setTimeout(
        () => {
          setIsRevealComplete(true);
          setAnimatedTotals(null);
        },
        Math.max(countUpDurationMs, boxItems.length * stepIntervalMs) + 50,
      );
      timers.push(finishTimer);
    }, sweepDurationMs);
    timers.push(sweepTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [analysis, analysisRunId, isLoading, photos.length]);

  const roomTabs = useMemo(() => {
    if (!analysis) return ['ALL'];
    const uniqueRooms = Array.from(
      new Set(analysis.items.map((it) => it.room).filter(Boolean)),
    );
    return ['ALL', ...uniqueRooms];
  }, [analysis]);

  useEffect(() => {
    if (activeRoomTab !== 'ALL' && !roomTabs.includes(activeRoomTab)) {
      setActiveRoomTab('ALL');
    }
  }, [activeRoomTab, roomTabs]);

  function openEditSheet(item: DamagedItem) {
    setEditingItem(item);
    setIsSheetOpen(true);
  }

  function openAddSheet() {
    setEditingItem(null);
    setIsSheetOpen(true);
  }

  function closeSheet() {
    setIsSheetOpen(false);
    setEditingItem(null);
  }

  function handleSaveItem(saved: DamagedItem) {
    if (!analysis) return;

    const exists = analysis.items.some((it) => it.id === saved.id);
    const updated = exists
      ? analysis.items.map((it) => (it.id === saved.id ? saved : it))
      : [...analysis.items, saved];

    onUpdateItems(updated);
    closeSheet();
  }

  function handleDeleteItem(id: string) {
    if (!analysis) return;
    onUpdateItems(analysis.items.filter((it) => it.id !== id));
    closeSheet();
  }

  function handleToggleConfirmed(id: string) {
    if (!analysis) return;
    const updated = analysis.items.map((it) =>
      it.id === id ? { ...it, confirmed: !it.confirmed } : it,
    );
    onUpdateItems(updated);

    const total = updated.length;
    if (total > 0) {
      const done = updated.filter((it) => Boolean(it.confirmed)).length;
      toast.progress(
        done >= total
          ? copy.toast.allItemsConfirmed
          : copy.toast.itemsProgress(done, total),
        done,
        total,
      );
    }
  }

  function renderSeverityChip(level: DamageLevel) {
    if (level === 'Total loss') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C23B3B]/12 text-[#C23B3B] text-[13px] font-medium whitespace-nowrap">
          <AlertOctagon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{copy.review.damageLevels[level]}</span>
        </span>
      );
    }
    if (level === 'Repairable') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B7791F]/14 text-[#B7791F] text-[13px] font-medium whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{copy.review.damageLevels[level]}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2E7D5B]/12 text-[#2E7D5B] text-[13px] font-medium whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{copy.review.damageLevels[level]}</span>
      </span>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col">
        <main className="flex-1 fr-container pt-2 pb-28 lg:pb-12 space-y-4">
          <StepProgress
            currentStep="review"
            copy={copy}
            onSelectStep={(step) => {
              if (step === 'scan') onBackToScan();
            }}
          />

          <section
            aria-live="polite"
            className="glass fr-fade-up p-5 flex items-center gap-4"
          >
            <Loader2
              className="w-7 h-7 text-[#1F7A8C] animate-spin shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="text-[clamp(18px,2.2vw,21px)] font-medium text-[#0E1A1F]">
                {copy.review.loadingMessages[loadingMsgIndex]}
              </h2>
              <p className="mt-0.5 text-[15px] text-[#3A4C54] fr-tabular">
                {copy.review.loadingSubtext(photos.length)}
              </p>
            </div>
          </section>

          {/* Responsive skeleton placeholders while loading */}
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 lg:items-start">
            <div className="lg:col-span-5 glass p-3 space-y-2.5">
              <div className="fr-skeleton aspect-[4/3] w-full rounded-[20px]" />
              <div className="flex items-center justify-between px-2">
                <div className="fr-skeleton h-4 w-32 rounded-full" />
                <div className="fr-skeleton h-4 w-20 rounded-full" />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="glass p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="fr-skeleton h-4 w-28 rounded-full" />
                  <div className="fr-skeleton h-6 w-20 rounded-full" />
                </div>
                <div className="fr-skeleton h-12 w-48 rounded-[14px]" />
                <div className="fr-skeleton h-4 w-32 rounded-full" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="glass p-4 space-y-2.5">
                  <div className="fr-skeleton h-4 w-20 rounded-full" />
                  <div className="fr-skeleton h-9 w-16 rounded-[12px]" />
                  <div className="fr-skeleton h-3.5 w-24 rounded-full" />
                </div>
                <div className="glass p-4 space-y-2.5">
                  <div className="fr-skeleton h-4 w-20 rounded-full" />
                  <div className="fr-skeleton h-9 w-20 rounded-[12px]" />
                  <div className="fr-skeleton h-3.5 w-28 rounded-full" />
                </div>
              </div>

              <div className="glass p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="rounded-[20px] bg-white/45 p-3 flex items-start gap-3">
                    <div className="fr-skeleton w-14 h-14 rounded-[16px] shrink-0" />
                    <div className="flex-1 space-y-2 pt-0.5">
                      <div className="fr-skeleton h-4 w-3/4 rounded-full" />
                      <div className="fr-skeleton h-3.5 w-1/2 rounded-full" />
                      <div className="fr-skeleton h-5 w-20 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="flex-1 flex flex-col">
        <main className="flex-1 fr-container pt-2 pb-28 lg:pb-12 space-y-4">
          <StepProgress
            currentStep="review"
            copy={copy}
            onSelectStep={(step) => {
              if (step === 'scan') onBackToScan();
            }}
          />

          <section
            role="alert"
            className="max-w-[640px] mx-auto rounded-[28px] bg-[#C23B3B] text-[#FFFFFF] p-6 space-y-5"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="w-6 h-6 shrink-0 mt-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <h2 className="text-[20px] font-medium">
                  {copy.review.errorTitle}
                </h2>
                <p className="mt-1.5 text-[16px] text-[#FFFFFF]/95 leading-[1.5]">
                  {error || copy.review.errorFallback}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRetry}
                className="fr-pressable h-[52px] px-5 rounded-full bg-[#FFFFFF] text-[#0E1A1F] font-medium text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.review.retryCta}</span>
              </button>

              <button
                type="button"
                onClick={onBackToScan}
                className="fr-pressable h-[52px] px-5 rounded-full bg-white/20 text-[#FFFFFF] font-medium text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.review.backToPhotos}</span>
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const totalMinRM = analysis.items.reduce((sum, it) => sum + it.estimatedMinRM, 0);
  const totalMaxRM = analysis.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
  const displayedMinRM = animatedTotals ? animatedTotals.min : totalMinRM;
  const displayedMaxRM = animatedTotals ? animatedTotals.max : totalMaxRM;

  const confirmedCount = analysis.items.filter((it) => Boolean(it.confirmed)).length;
  const totalLossCount = analysis.items.filter((it) => it.damageLevel === 'Total loss').length;
  const lowConfidenceCount = analysis.items.filter((it) => it.confidence === 'Low').length;
  const statusPillText =
    totalLossCount > 0
      ? copy.review.statusHighLoss
      : lowConfidenceCount > 0
        ? copy.review.statusNeedsReview
        : copy.review.statusReady;

  // Mini bar chart values: group estimatedMaxRM by category/room (top 5 bars)
  const roomTotals = roomTabs
    .filter((r) => r !== 'ALL')
    .map((room) => ({
      room,
      value: analysis.items
        .filter((it) => it.room === room)
        .reduce((sum, it) => sum + it.estimatedMaxRM, 0),
    }))
    .slice(0, 5);

  const chartValues =
    roomTotals.length >= 2
      ? roomTotals.map((r) => r.value)
      : [
          analysis.items.filter((i) => i.damageLevel === 'Total loss').reduce((s, i) => s + i.estimatedMaxRM, 0),
          analysis.items.filter((i) => i.damageLevel === 'Repairable').reduce((s, i) => s + i.estimatedMaxRM, 0),
          analysis.items.filter((i) => i.damageLevel === 'Minor').reduce((s, i) => s + i.estimatedMaxRM, 0),
        ];

  const maxBarValue = Math.max(1, ...chartValues);
  const largestBarIdx = chartValues.indexOf(Math.max(...chartValues));

  const filteredItems = analysis.items.filter((item) => {
    const matchesRoom = activeRoomTab === 'ALL' || item.room === activeRoomTab;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.room.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesRoom && matchesSearch;
  });

  const defaultRoom = photos[0]?.room || 'Living room';

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 fr-container pt-2 pb-32 lg:pb-12 space-y-4">
        <StepProgress
          currentStep="review"
          copy={copy}
          onSelectStep={(step) => {
            if (step === 'scan') onBackToScan();
          }}
        />

        {/* 1. Safety hazard card(s) at the very top — solid #C23B3B background, white text (never glass) */}
        {analysis.safetyHazards.length > 0 && (
          <section aria-label="Safety hazards" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analysis.safetyHazards.map((hazard, index) => (
              <div
                key={`${hazard.hazard}-${index}`}
                role="alert"
                className="fr-fade-up w-full rounded-[28px] bg-[#C23B3B] text-[#FFFFFF] p-5 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-[14px] font-medium">
                  <ShieldAlert className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {hazard.severity === 'Critical'
                      ? copy.review.hazardCriticalLabel
                      : copy.review.hazardWarningLabel}
                  </span>
                </div>
                <p className="text-[19px] font-medium leading-snug">
                  {hazard.hazard}
                </p>
                <p className="text-[15px] text-[#FFFFFF]/95 leading-[1.45]">
                  <span className="font-medium">{copy.review.hazardActionPrefix} </span>
                  {hazard.action}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Desktop 2-col split: Left = sticky carousel, Right = totals + item list */}
        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 lg:items-start">
          {/* Desktop sticky left column: visual evidence carousel */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-4 min-w-0">
            <EvidencePhotoCarousel
              photos={photos}
              items={analysis.items}
              copy={copy}
              isSweepActive={isSweepActive}
              revealedItemIds={revealedItemIds}
              isRevealComplete={isRevealComplete}
              onSelectItem={openEditSheet}
            />
          </div>

          <div className="space-y-4 lg:col-span-7 min-w-0">
            {/* 2. Stat card (pinned at top while scrolling on mobile/tablet): Hero number + Status pill + Mini vertical bar chart */}
            <section
              aria-label="Claim totals"
              style={{ animationDelay: '60ms' }}
              className="sticky top-2 z-20 lg:static glass fr-fade-up p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#3A4C54]">
                  <Wallet className="w-4 h-4 text-[#1F7A8C] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.review.totalsLossLabel}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-[#0E1A1F] text-[#FFFFFF] text-[13px] font-medium whitespace-nowrap">
                  {statusPillText}
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5 leading-none">
                    <span className="text-[20px] font-normal text-[#3A4C54]">RM</span>
                    <span className="text-[clamp(38px,5vw,52px)] font-light tracking-[-0.02em] text-[#0E1A1F] fr-tabular leading-none">
                      {formatNumber(displayedMinRM)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[15px] text-[#3A4C54] fr-tabular">
                    to RM {formatNumber(displayedMaxRM)}
                  </p>
                </div>

                {/* Mini vertical bar chart: largest bar in --accent, rest white at 70% */}
                <div
                  aria-hidden="true"
                  className="flex items-end gap-1.5 h-14 px-2 py-1 rounded-[14px] bg-white/30 shrink-0"
                >
                  {chartValues.map((val, idx) => {
                    const pct = Math.max(22, Math.round((val / maxBarValue) * 100));
                    const isLargest = idx === largestBarIdx && val > 0;
                    return (
                      <div
                        key={idx}
                        style={{ height: `${pct}%` }}
                        className={`w-2.5 rounded-full transition-all duration-300 ${
                          isLargest ? 'bg-[#1F7A8C]' : 'bg-white/75'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Metric mini-cards (2-column grid of .glass cards) */}
            <section
              aria-label="Key metrics"
              style={{ animationDelay: '120ms' }}
              className="grid grid-cols-2 gap-3 fr-fade-up"
            >
              <div className="glass p-4 flex flex-col justify-between min-w-0">
                <div className="flex items-center gap-1.5 text-[15px] text-[#3A4C54]">
                  <Package className="w-4 h-4 text-[#1F7A8C] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.review.totalsItemsLabel}</span>
                </div>
                <p className="mt-2 text-[clamp(30px,4vw,38px)] font-light tracking-[-0.02em] text-[#0E1A1F] fr-tabular leading-none">
                  {analysis.items.length}
                </p>
                <p className="mt-1.5 text-[14px] text-[#3A4C54] fr-tabular">
                  {copy.review.confirmedProgress(confirmedCount, analysis.items.length)}
                </p>
              </div>

              <div className="glass p-4 flex flex-col justify-between min-w-0">
                <div className="flex items-center gap-1.5 text-[15px] text-[#3A4C54]">
                  <Droplets className="w-4 h-4 text-[#1F7A8C] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.review.totalsWaterLineLabel}</span>
                </div>
                <p className="mt-2 text-[clamp(30px,4vw,38px)] font-light tracking-[-0.02em] text-[#0E1A1F] fr-tabular leading-none">
                  {analysis.waterLine.heightCm !== null ? (
                    <>
                      {analysis.waterLine.heightCm}
                      <span className="text-[18px] font-normal text-[#3A4C54] ml-1">cm</span>
                    </>
                  ) : (
                    '—'
                  )}
                </p>
                <p className="mt-1.5 text-[14px] text-[#3A4C54] truncate">
                  {analysis.waterLine.heightCm !== null
                    ? analysis.waterLine.basis
                    : copy.review.waterLineUnknown}
                </p>
              </div>
            </section>

            {/* 3. AI row: .glass card with round sparkle tile */}
            <section style={{ animationDelay: '180ms' }} className="fr-fade-up">
              <button
                type="button"
                aria-expanded={isSummaryExpanded}
                onClick={() => setIsSummaryExpanded((prev) => !prev)}
                className="glass fr-pressable w-full p-4 text-left cursor-pointer block"
              >
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-white/80 flex items-center justify-center shrink-0 text-[#1F7A8C]">
                    <Sparkles className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[17px] font-medium text-[#0E1A1F] leading-snug">
                      {copy.review.aiSummaryTitle}
                    </p>
                    <p className={`text-[15px] text-[#3A4C54] mt-0.5 ${isSummaryExpanded ? '' : 'truncate'}`}>
                      {analysis.summary}
                    </p>
                  </div>
                  {isSummaryExpanded ? (
                    <ChevronDown className="w-5 h-5 text-[#3A4C54] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[#3A4C54] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>

                {isSummaryExpanded && analysis.waterLine.basis && (
                  <p className="mt-3 pt-3 border-t border-[#0E1A1F]/10 text-[15px] text-[#3A4C54] leading-[1.5]">
                    {analysis.waterLine.basis}
                  </p>
                )}
              </button>
            </section>

            {/* Mobile & Tablet visual evidence carousel above item cards */}
            <div className="lg:hidden">
              <EvidencePhotoCarousel
                photos={photos}
                items={analysis.items}
                copy={copy}
                isSweepActive={isSweepActive}
                revealedItemIds={revealedItemIds}
                isRevealComplete={isRevealComplete}
                onSelectItem={openEditSheet}
              />
            </div>

            {/* 4. Item list section */}
            <section aria-labelledby="items-heading" className="space-y-3">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h2 id="items-heading" className="text-[clamp(18px,2.2vw,22px)] font-medium text-[#0E1A1F]">
                  {copy.review.itemsHeading}
                </h2>
                <span className="text-[15px] text-[#3A4C54] fr-tabular">
                  {copy.review.totalsItemCount(filteredItems.length)}
                </span>
              </div>

              {/* Room filter text tabs with 2px --ink underline on active */}
              {roomTabs.length > 2 && (
                <div
                  role="tablist"
                  aria-label="Filter items by room"
                  className="flex items-center gap-5 overflow-x-auto px-1 pb-1"
                >
                  {roomTabs.map((tab) => {
                    const isSelected = activeRoomTab === tab;
                    const label = tab === 'ALL' ? copy.review.allRoomsTab : tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveRoomTab(tab)}
                        className={`fr-pressable pb-2 text-[16px] whitespace-nowrap cursor-pointer border-b-2 ${
                          isSelected
                            ? 'border-[#0E1A1F] text-[#0E1A1F] font-medium'
                            : 'border-transparent text-[#3A4C54]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Search input pill (.glass-sm 56px tall) with clear (×) button */}
              {analysis.items.length > 3 && (
                <div className="glass-sm h-[56px] px-4 flex items-center gap-2.5">
                  <Search className="w-5 h-5 text-[#3A4C54] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.review.searchPlaceholder}
                    aria-label={copy.review.searchPlaceholder}
                    className="flex-1 min-w-0 bg-transparent text-[17px] text-[#0E1A1F] placeholder:text-[#3A4C54] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="fr-pressable h-[38px] px-2.5 rounded-full bg-white/75 text-[#0E1A1F] text-[13px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.review.clearSearch}</span>
                    </button>
                  )}
                </div>
              )}

              {/* List rows inside a .glass card: 1-col mobile, 2-col tablet & desktop */}
              <div className="glass p-4">
                {filteredItems.length === 0 ? (
                  <p className="text-[16px] text-[#3A4C54] py-2">{copy.review.noItemsMessage}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredItems.map((item) => {
                      const sourcePhoto =
                        item.photoIndex !== null &&
                        item.photoIndex >= 0 &&
                        item.photoIndex < photos.length
                          ? photos[item.photoIndex]
                          : null;
                      const qty = item.quantity ?? 1;
                      const isConfirmed = Boolean(item.confirmed);

                      return (
                        <div
                          key={item.id}
                          className="rounded-[20px] bg-white/45 p-3 flex items-start gap-2.5 min-w-0"
                        >
                          <button
                            type="button"
                            onClick={() => openEditSheet(item)}
                            className="fr-pressable flex-1 min-w-0 text-left flex items-start gap-2.5 cursor-pointer"
                          >
                            <div className="w-14 h-14 rounded-[16px] bg-white/80 overflow-hidden shrink-0 flex items-center justify-center">
                              <CroppedItemThumbnail
                                photo={sourcePhoto}
                                boundingBox={item.boundingBox}
                                alt={item.name}
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-[16px] font-medium text-[#0E1A1F] leading-snug">
                                {item.name}
                              </p>
                              <p className="text-[14px] text-[#3A4C54] fr-tabular mt-0.5">
                                RM {formatNumber(item.estimatedMinRM)}–{formatNumber(item.estimatedMaxRM)} · {item.room}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                {renderSeverityChip(item.damageLevel)}
                                {item.confidence === 'Low' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B7791F]/14 text-[#B7791F] text-[13px] font-medium whitespace-nowrap">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                    <span>{copy.review.pleaseCheckTag}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span className="px-2.5 py-0.5 rounded-full border border-[#0E1A1F]/20 text-[13px] font-medium text-[#0E1A1F] fr-tabular">
                              ×{qty}
                            </span>

                            <button
                              type="button"
                              aria-pressed={isConfirmed}
                              onClick={() => handleToggleConfirmed(item.id)}
                              className="fr-pressable flex flex-col items-center gap-0.5 cursor-pointer group"
                            >
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                  isConfirmed
                                    ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                                    : 'border-2 border-[#0E1A1F]/35 bg-white/50 text-transparent'
                                }`}
                              >
                                <Check className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                              </span>
                              <span className="text-[11px] font-medium text-[#3A4C54]">
                                {copy.review.confirmItemLabel}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 5. "+ Add an item we missed" + Desktop inline Build Claim button */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={openAddSheet}
                  className="glass-sm fr-pressable w-full h-[56px] px-5 text-[#0E1A1F] font-medium text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ClipboardPlus className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.review.addMissedCta}</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading || isBuildingClaim}
                  onClick={onBuildClaimPack}
                  className={`hidden lg:inline-flex fr-pressable w-full h-[56px] px-6 rounded-full text-[17px] font-medium items-center justify-center gap-2 whitespace-nowrap ${
                    isLoading || isBuildingClaim
                      ? 'bg-[#0E1A1F]/25 text-[#3A4C54] cursor-not-allowed'
                      : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
                  }`}
                >
                  <span>{copy.review.buildClaimCta.replace(/\s*→$/, '')}</span>
                  <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </section>

            {/* 6. Disclaimer */}
            <p className="px-1 flex items-start gap-2 text-[15px] text-[#3A4C54] leading-[1.45]">
              <Info className="w-4 h-4 shrink-0 mt-1" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.review.disclaimer}</span>
            </p>
          </div>
        </div>
      </main>

      {/* 7. Floating .glass bottom bar (<1024px) */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-30 pointer-events-none">
        <div className="glass max-w-[448px] sm:max-w-[656px] mx-auto p-2 pointer-events-auto">
          <button
            type="button"
            disabled={isLoading || isBuildingClaim}
            onClick={onBuildClaimPack}
            className={`fr-pressable w-full h-[56px] px-6 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              isLoading || isBuildingClaim
                ? 'bg-[#0E1A1F]/25 text-[#3A4C54] cursor-not-allowed'
                : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
            }`}
          >
            <span>{copy.review.buildClaimCta.replace(/\s*→$/, '')}</span>
            <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <ItemEditSheet
        isOpen={isSheetOpen}
        item={editingItem}
        defaultRoom={defaultRoom}
        copy={copy}
        onClose={closeSheet}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />
    </div>
  );
}
