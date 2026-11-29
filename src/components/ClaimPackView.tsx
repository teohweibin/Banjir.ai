import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPlus,
  Copy,
  ExternalLink,
  FileText,
  History,
  Home,
  MessageCircle,
  Pencil,
  Printer,
  Wrench,
  X,
} from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { CopyBundle } from '../i18n/copy';
import {
  ActionPlanItem,
  ActionUrgency,
  AnalysisResult,
  ClaimFormData,
  ClaimPackResult,
  DamageLevel,
  DamagedItem,
  GroundingSource,
  InitialClaimEstimate,
  ItemEditHistoryEntry,
  UploadedPhoto,
} from '../types/flood';
import { ClaimPhotoGallery } from './ClaimPhotoGallery';
import { CroppedItemThumbnail } from './CroppedItemThumbnail';
import { FloodSafetyGuide } from './FloodSafetyGuide';
import { ItemEditSheet } from './ItemEditSheet';
import { Logo, Wordmark } from './Logo';

interface ClaimPackViewProps {
  copy: CopyBundle;
  form: ClaimFormData;
  photos: UploadedPhoto[];
  analysis: AnalysisResult;
  claimPack: ClaimPackResult;
  sources: GroundingSource[];
  initialCheckedDocs?: Record<number, boolean>;
  initialCheckedActions?: Record<number, boolean>;
  editHistory: ItemEditHistoryEntry[];
  initialEstimate: InitialClaimEstimate | null;
  isSaved: boolean;
  isSaving: boolean;
  onSavePack: (payload: {
    coverLetterSubject: string;
    coverLetterBody: string;
    checkedDocs: Record<number, boolean>;
    checkedActions: Record<number, boolean>;
  }) => void;
  onDraftChange?: (payload: {
    coverLetterSubject: string;
    coverLetterBody: string;
    checkedDocs: Record<number, boolean>;
    checkedActions: Record<number, boolean>;
    silentToast?: boolean;
  }) => void;
  onUpdateItems: (items: DamagedItem[]) => void;
  onEditDetails: () => void;
  onBackToHome: () => void;
}

interface CalendarEventItem {
  id: string;
  title: string;
  dateLabel: string;
  url: string;
}

type SectionKey = 'letter' | 'inventory' | 'checklist' | 'actions' | 'sources';
type ClaimPackTab = 'document' | 'history';

function formatRM(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY')}`;
}

function addDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function toCompactDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

function getTodayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildGoogleCalendarUrl(title: string, startISO: string, details: string): string {
  const endISO = addDaysISO(startISO, 1);
  const dates = `${toCompactDate(startISO)}/${toCompactDate(endISO)}`;
  return (
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${encodeURIComponent(dates)}` +
    `&details=${encodeURIComponent(details)}`
  );
}

export function ClaimPackView({
  copy,
  form,
  photos,
  analysis,
  claimPack,
  sources,
  initialCheckedDocs,
  initialCheckedActions,
  editHistory,
  initialEstimate,
  isSaved,
  isSaving,
  onSavePack,
  onDraftChange,
  onUpdateItems,
  onEditDetails,
  onBackToHome,
}: ClaimPackViewProps) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<ClaimPackTab>('document');
  const [letterSubject, setLetterSubject] = useState(claimPack.coverLetter.subject);
  const [letterBody, setLetterBody] = useState(claimPack.coverLetter.body);
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>(
    initialCheckedDocs ?? {},
  );
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>(
    initialCheckedActions ?? {},
  );
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    letter: true,
    inventory: true,
    checklist: true,
    actions: true,
    sources: true,
  });
  const [copied, setCopied] = useState(false);
  const [isCalendarSheetOpen, setIsCalendarSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DamagedItem | null>(null);
  const [editorPhotoContext, setEditorPhotoContext] = useState<{
    photoIndex: number | null;
    room: string;
  } | null>(null);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);

  useEffect(() => {
    setLetterSubject(claimPack.coverLetter.subject);
    setLetterBody(claimPack.coverLetter.body);
    setCheckedDocs(initialCheckedDocs ?? {});
    setCheckedActions(initialCheckedActions ?? {});
  }, [claimPack, initialCheckedDocs, initialCheckedActions]);

  const totalMinRM = useMemo(
    () => analysis.items.reduce((sum, it) => sum + it.estimatedMinRM, 0),
    [analysis.items],
  );
  const totalMaxRM = useMemo(
    () => analysis.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0),
    [analysis.items],
  );

  const todayISO = getTodayLocalISO();

  const calendarEvents: CalendarEventItem[] = useMemo(() => {
    const withDeadlines = claimPack.routes.filter((r) => Boolean(r.deadlineDateISO));
    if (withDeadlines.length > 0) {
      return withDeadlines.map((r, idx) => {
        const startISO = r.deadlineDateISO as string;
        const details = [
          r.whoToContact ? `Contact: ${r.whoToContact}` : '',
          r.howToApply ? `Steps: ${r.howToApply}` : '',
          r.deadlineText ? `Deadline: ${r.deadlineText}` : '',
        ]
          .filter(Boolean)
          .join('\n\n');
        return {
          id: `cal-${idx}`,
          title: `${r.name} — Banjir.ai`,
          dateLabel: startISO,
          url: buildGoogleCalendarUrl(`${r.name}`, startISO, details),
        };
      });
    }

    const followUpISO = addDaysISO(todayISO, 7);
    const routeNames = claimPack.routes.map((r) => `• ${r.name}: ${r.whoToContact}`).join('\n');
    const details = [
      `Follow up on flood damage claim (${formatRM(totalMinRM)} – ${formatRM(totalMaxRM)}).`,
      routeNames ? `\nRoutes:\n${routeNames}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return [
      {
        id: 'cal-followup',
        title: copy.claimPack.followUpTitle,
        dateLabel: followUpISO,
        url: buildGoogleCalendarUrl(copy.claimPack.followUpTitle, followUpISO, details),
      },
    ];
  }, [claimPack.routes, copy.claimPack.followUpTitle, todayISO, totalMaxRM, totalMinRM]);

  const whatsappUrl = useMemo(() => {
    const nextTodayStep =
      claimPack.actionPlan.find((a) => a.urgency === 'Today') ??
      claimPack.actionPlan[0];
    const lines = [
      `Banjir.ai Claim Summary (${form.state})`,
      `Flood date: ${form.floodDate}`,
      `Estimated total loss: ${formatRM(totalMinRM)} – ${formatRM(totalMaxRM)} (${analysis.items.length} items)`,
      nextTodayStep
        ? `Next step (${nextTodayStep.urgency}): ${nextTodayStep.title} — ${nextTodayStep.detail}`
        : '',
    ].filter(Boolean);

    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [analysis.items.length, claimPack.actionPlan, form.floodDate, form.state, totalMaxRM, totalMinRM]);

  const groupedActions: Array<{
    urgency: ActionUrgency;
    label: string;
    items: Array<{ step: ActionPlanItem; index: number }>;
  }> = useMemo(() => {
    const indexed = claimPack.actionPlan.map((step, index) => ({ step, index }));
    const buckets: Array<{ urgency: ActionUrgency; label: string }> = [
      { urgency: 'Today', label: copy.claimPack.urgencyToday },
      { urgency: 'This week', label: copy.claimPack.urgencyThisWeek },
      { urgency: 'Later', label: copy.claimPack.urgencyLater },
    ];
    return buckets
      .map((b) => ({
        ...b,
        items: indexed.filter((entry) => entry.step.urgency === b.urgency),
      }))
      .filter((b) => b.items.length > 0);
  }, [
    claimPack.actionPlan,
    copy.claimPack.urgencyLater,
    copy.claimPack.urgencyThisWeek,
    copy.claimPack.urgencyToday,
  ]);

  const checkedCount = claimPack.documentsChecklist.filter((_, idx) => checkedDocs[idx]).length;
  const checkedActionsCount = claimPack.actionPlan.filter((_, idx) => checkedActions[idx]).length;

  function toggleSection(key: SectionKey) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleDocument(idx: number) {
    const next = { ...checkedDocs, [idx]: !checkedDocs[idx] };
    setCheckedDocs(next);
    const total = claimPack.documentsChecklist.length;
    const done = claimPack.documentsChecklist.filter((_, i) => Boolean(next[i])).length;
    if (total > 0) {
      toast.progress(
        done >= total ? copy.toast.allDocsReady : copy.toast.docsProgress(done, total),
        done,
        total,
      );
    }
    onDraftChange?.({
      coverLetterSubject: letterSubject,
      coverLetterBody: letterBody,
      checkedDocs: next,
      checkedActions,
      silentToast: true,
    });
  }

  function toggleActionStep(idx: number) {
    const next = { ...checkedActions, [idx]: !checkedActions[idx] };
    setCheckedActions(next);
    const total = claimPack.actionPlan.length;
    const done = claimPack.actionPlan.filter((_, i) => Boolean(next[i])).length;
    if (total > 0) {
      toast.progress(
        done >= total ? copy.toast.allActionsDone : copy.toast.actionsProgress(done, total),
        done,
        total,
      );
    }
    onDraftChange?.({
      coverLetterSubject: letterSubject,
      coverLetterBody: letterBody,
      checkedDocs,
      checkedActions: next,
      silentToast: true,
    });
  }

  function handleSaveClick() {
    onSavePack({
      coverLetterSubject: letterSubject,
      coverLetterBody: letterBody,
      checkedDocs,
      checkedActions,
    });
  }

  function openItemEditor(
    item: DamagedItem | null,
    photoContext?: { photoIndex: number | null; room: string },
  ) {
    setEditingItem(item);
    setEditorPhotoContext(photoContext ?? null);
    setIsEditSheetOpen(true);
  }

  function closeItemEditor() {
    setIsEditSheetOpen(false);
    setEditingItem(null);
    setEditorPhotoContext(null);
  }

  function handleSaveEditedItem(saved: DamagedItem) {
    const exists = analysis.items.some((it) => it.id === saved.id);
    const updated = exists
      ? analysis.items.map((it) => (it.id === saved.id ? saved : it))
      : [...analysis.items, saved];
    onUpdateItems(updated);
    closeItemEditor();
  }

  function handleDeleteEditedItem(id: string) {
    onUpdateItems(analysis.items.filter((it) => it.id !== id));
    closeItemEditor();
  }

  function formatHistoryTimestamp(iso: string): string {
    try {
      const dt = new Date(iso);
      if (Number.isNaN(dt.getTime())) return iso;
      return dt.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }

  function formatDeltaRM(minDelta: number, maxDelta: number): string {
    if (minDelta === 0 && maxDelta === 0) {
      return copy.claimPack.historyNoChange;
    }
    const formatSigned = (val: number) =>
      val >= 0
        ? `+RM ${val.toLocaleString('en-MY')}`
        : `-RM ${Math.abs(val).toLocaleString('en-MY')}`;
    if (minDelta === maxDelta) {
      return formatSigned(minDelta);
    }
    return `${formatSigned(minDelta)} to ${formatSigned(maxDelta)}`;
  }

  const baselineMinRM = initialEstimate?.minRM ?? totalMinRM;
  const baselineMaxRM = initialEstimate?.maxRM ?? totalMaxRM;
  const baselineItemCount = initialEstimate?.itemCount ?? analysis.items.length;
  const netMinDelta = totalMinRM - baselineMinRM;
  const netMaxDelta = totalMaxRM - baselineMaxRM;
  const reverseChronologicalHistory = useMemo(
    () => [...editHistory].reverse(),
    [editHistory],
  );

  function handlePrint() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    window.print();
  }

  async function handleCopyLetter() {
    const fullLetter = `${letterSubject}\n\n${letterBody}`;
    try {
      await navigator.clipboard.writeText(fullLetter);
      setCopied(true);
      toast.success(copy.toast.letterCopied);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = fullLetter;
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        const ok = document.execCommand('copy');
        if (ok) {
          setCopied(true);
          toast.success(copy.toast.letterCopied);
          window.setTimeout(() => setCopied(false), 2500);
        } else {
          toast.error(copy.toast.copyFailed, {
            onRetry: () => void handleCopyLetter(),
            retryLabel: copy.review.retryCta,
          });
        }
      } catch {
        toast.error(copy.toast.copyFailed, {
          onRetry: () => void handleCopyLetter(),
          retryLabel: copy.review.retryCta,
        });
      } finally {
        document.body.removeChild(helper);
      }
    }
  }

  function renderDamageBadge(level: DamageLevel) {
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

  function renderSectionHeader(key: SectionKey, title: string, rightNote?: string) {
    const isOpen = openSections[key];
    return (
      <div className="flex items-center justify-between gap-3 py-3 border-b border-[#0E1A1F]/10">
        <div className="min-w-0">
          <h2 className="text-[20px] font-medium text-[#0E1A1F] leading-snug">{title}</h2>
          {rightNote && (
            <p className="text-[14px] text-[#3A4C54] fr-tabular mt-0.5">{rightNote}</p>
          )}
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => toggleSection(key)}
          className="fr-print-hidden fr-pressable min-h-[40px] px-3 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] text-[14px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
        >
          {isOpen ? (
            <>
              <ChevronUp className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claimPack.hideSection}</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claimPack.showSection}</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="fr-print-wrapper max-w-[800px] mx-auto space-y-4">
      {/* Desktop sticky top action row (>=1024px): Edit details + Back to home left, action buttons sticky top-right */}
      <div className="fr-print-hidden hidden lg:flex lg:flex-wrap lg:sticky lg:top-4 lg:z-20 lg:items-center lg:justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEditDetails}
            className="glass-sm fr-pressable h-[44px] px-3.5 text-[#0E1A1F] font-medium text-[14px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.claim.editDetailsCta}</span>
          </button>

          <button
            type="button"
            onClick={onBackToHome}
            className="glass-sm fr-pressable h-[44px] px-3.5 text-[#0E1A1F] font-medium text-[14px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.backToHomeCta}</span>
          </button>
        </div>

        <div className="glass shrink-0 max-w-full ml-auto p-1.5 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveClick}
            className={`fr-pressable h-[44px] px-3.5 rounded-full font-medium text-[14px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isSaved
                ? 'bg-[#2E7D5B] text-[#FFFFFF]'
                : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claimPack.savedBtn}</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claimPack.saveBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="fr-pressable h-[44px] px-3.5 rounded-full bg-[#0E1A1F] text-[#FFFFFF] font-medium text-[14px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.claimPack.pdfBtn}</span>
          </button>

          {calendarEvents.length === 1 ? (
            <a
              href={calendarEvents[0].url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => toast.success(copy.toast.calendarOpened)}
              className="fr-pressable h-[44px] px-3.5 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] font-medium text-[14px] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claimPack.calendarBtn}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setIsCalendarSheetOpen(true)}
              className="fr-pressable h-[44px] px-3.5 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] font-medium text-[14px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claimPack.calendarBtn}</span>
            </button>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fr-pressable h-[44px] px-3.5 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] font-medium text-[14px] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.claimPack.whatsappBtn}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLetter}
            className={`fr-pressable h-[44px] px-3.5 rounded-full font-medium text-[14px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              copied
                ? 'bg-[#2E7D5B] text-[#FFFFFF]'
                : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claimPack.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claimPack.copyBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tab switcher: Claim pack document vs Edit history */}
      <div className="fr-print-hidden flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={copy.claimPack.docSubtitle}
          className="glass-sm p-1 inline-flex items-center gap-1 max-w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'document'}
            onClick={() => setActiveTab('document')}
            className={`fr-pressable h-[40px] px-4 rounded-full text-[14px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'document'
                ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                : 'text-[#0E1A1F]'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.claimPack.tabDocument}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'history'}
            onClick={() => setActiveTab('history')}
            className={`fr-pressable h-[40px] px-4 rounded-full text-[14px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                : 'text-[#0E1A1F]'
            }`}
          >
            <History className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.claimPack.tabHistory}</span>
            {editHistory.length > 0 && (
              <span
                className={`fr-tabular ${
                  activeTab === 'history' ? 'text-[#FFFFFF]/80' : 'text-[#3A4C54]'
                }`}
              >
                · {editHistory.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'history' && (
        <div className="fr-print-hidden space-y-4">
          <section className="glass fr-fade-up p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-[20px] font-medium text-[#0E1A1F] leading-snug">
                  {copy.claimPack.historyTitle}
                </h2>
                <p className="mt-1 text-[15px] text-[#3A4C54]">
                  {copy.claimPack.historySubtitle}
                </p>
              </div>
              <span className="text-[14px] font-medium text-[#3A4C54] fr-tabular">
                {copy.claimPack.historyEditsCount(editHistory.length)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-[20px] bg-white/60 border border-white/80 p-4 space-y-1">
                <p className="text-[13px] font-medium text-[#3A4C54]">
                  {copy.claimPack.historyInitialLabel}
                </p>
                <p className="text-[18px] font-medium text-[#0E1A1F] fr-tabular">
                  {formatRM(baselineMinRM)} – {formatRM(baselineMaxRM)}
                </p>
                <p className="text-[13px] text-[#3A4C54] fr-tabular">
                  {copy.review.totalsItemCount(baselineItemCount)}
                </p>
              </div>

              <div className="rounded-[20px] bg-white/60 border border-white/80 p-4 space-y-1">
                <p className="text-[13px] font-medium text-[#3A4C54]">
                  {copy.claimPack.historyCurrentLabel}
                </p>
                <p className="text-[18px] font-medium text-[#0E1A1F] fr-tabular">
                  {formatRM(totalMinRM)} – {formatRM(totalMaxRM)}
                </p>
                <p className="text-[13px] text-[#3A4C54] fr-tabular">
                  {copy.review.totalsItemCount(analysis.items.length)}
                </p>
              </div>

              <div className="rounded-[20px] bg-white/60 border border-white/80 p-4 space-y-1">
                <p className="text-[13px] font-medium text-[#3A4C54]">
                  {copy.claimPack.historyDeltaLabel}
                </p>
                <p
                  className={`text-[18px] font-medium fr-tabular ${
                    netMaxDelta > 0 || netMinDelta > 0
                      ? 'text-[#1F7A8C]'
                      : netMaxDelta < 0 || netMinDelta < 0
                        ? 'text-[#B7791F]'
                        : 'text-[#0E1A1F]'
                  }`}
                >
                  {formatDeltaRM(netMinDelta, netMaxDelta)}
                </p>
                <p className="text-[13px] text-[#3A4C54] fr-tabular">
                  {copy.claimPack.historyEditsCount(editHistory.length)}
                </p>
              </div>
            </div>
          </section>

          <section className="glass fr-fade-up p-5 sm:p-6 space-y-3">
            {reverseChronologicalHistory.length === 0 ? (
              <div className="py-4 space-y-3 text-center sm:text-left">
                <p className="text-[17px] font-medium text-[#0E1A1F]">
                  {copy.claimPack.historyEmptyTitle}
                </p>
                <p className="text-[15px] text-[#3A4C54] leading-relaxed">
                  {copy.claimPack.historyEmptyDesc}
                </p>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('document');
                      setOpenSections((prev) => ({ ...prev, inventory: true }));
                    }}
                    className="glass-sm fr-pressable h-[44px] px-4 text-[#0E1A1F] text-[14px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{copy.claimPack.historyGoToInventory}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {reverseChronologicalHistory.map((entry) => {
                  const actionLabel =
                    entry.action === 'added'
                      ? copy.claimPack.historyActionAdded
                      : entry.action === 'deleted'
                        ? copy.claimPack.historyActionDeleted
                        : copy.claimPack.historyActionEdited;
                  const valuationChanged =
                    entry.previousMinRM !== entry.newMinRM ||
                    entry.previousMaxRM !== entry.newMaxRM;
                  const damageChanged = entry.previousDamageLevel !== entry.newDamageLevel;

                  return (
                    <article
                      key={entry.id}
                      className="rounded-[20px] bg-white/60 border border-white/80 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[16px] font-medium text-[#0E1A1F] leading-snug">
                            {entry.itemName}
                          </h3>
                          <p className="text-[13px] text-[#3A4C54] mt-0.5">
                            <span>{entry.room}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="font-medium text-[#1F7A8C]">{actionLabel}</span>
                          </p>
                        </div>
                        <time
                          dateTime={entry.timestamp}
                          className="text-[13px] text-[#3A4C54] fr-tabular shrink-0"
                        >
                          {formatHistoryTimestamp(entry.timestamp)}
                        </time>
                      </div>

                      {valuationChanged && (
                        <div className="flex flex-wrap items-center gap-2 text-[14px] fr-tabular">
                          <span className="text-[#3A4C54]">
                            {copy.claimPack.historyValuationLabel}:
                          </span>
                          {entry.previousMinRM !== null && entry.previousMaxRM !== null && (
                            <span className="text-[#3A4C54] line-through">
                              {formatRM(entry.previousMinRM)}–{formatRM(entry.previousMaxRM)}
                            </span>
                          )}
                          {entry.previousMinRM !== null && entry.newMinRM !== null && (
                            <ArrowRight
                              className="w-3.5 h-3.5 text-[#3A4C54] shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                          {entry.newMinRM !== null && entry.newMaxRM !== null && (
                            <span className="font-medium text-[#0E1A1F]">
                              {formatRM(entry.newMinRM)}–{formatRM(entry.newMaxRM)}
                            </span>
                          )}
                        </div>
                      )}

                      {damageChanged && (
                        <div className="flex flex-wrap items-center gap-2 text-[14px]">
                          <span className="text-[#3A4C54]">
                            {copy.claimPack.historyDamageLabel}:
                          </span>
                          {entry.previousDamageLevel && renderDamageBadge(entry.previousDamageLevel)}
                          {entry.previousDamageLevel && entry.newDamageLevel && (
                            <ArrowRight
                              className="w-3.5 h-3.5 text-[#3A4C54] shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                          {entry.newDamageLevel && renderDamageBadge(entry.newDamageLevel)}
                        </div>
                      )}

                      <p className="pt-2 border-t border-[#0E1A1F]/10 text-[13px] text-[#3A4C54] fr-tabular">
                        {copy.claimPack.historyClaimTotalLabel}:{' '}
                        <span className="font-medium text-[#0E1A1F]">
                          {formatRM(entry.claimTotalMinRM)} – {formatRM(entry.claimTotalMaxRM)}
                        </span>
                      </p>
                    </article>
                  );
                })}

                <div className="rounded-[20px] bg-white/45 border border-white/75 p-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[15px] font-medium text-[#0E1A1F]">
                      {copy.claimPack.historyBaselineTitle}
                    </p>
                    <p className="text-[13px] text-[#3A4C54] fr-tabular">
                      {copy.review.totalsItemCount(baselineItemCount)}
                    </p>
                  </div>
                  <p className="text-[15px] font-medium text-[#0E1A1F] fr-tabular">
                    {formatRM(baselineMinRM)} – {formatRM(baselineMaxRM)}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Formal document page */}
      <article
        className={`glass fr-fade-up fr-print-doc bg-[#FFFFFF]/82 p-5 sm:p-7 space-y-5 ${
          activeTab === 'document' ? 'block' : 'hidden print:block'
        }`}
      >
        <header className="pb-4 border-b border-[#0E1A1F]/15">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-[16px]">
                <Logo size={22} animated={false} />
                <Wordmark />
              </div>
              <h2 className="mt-0.5 text-[clamp(20px,2.5vw,26px)] font-medium text-[#0E1A1F] leading-tight">
                {copy.claimPack.docSubtitle}
              </h2>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-[13px] text-[#3A4C54]">{copy.claimPack.generatedLabel}</p>
              <p className="text-[15px] font-medium text-[#0E1A1F] fr-tabular">{todayISO}</p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-[#0E1A1F]/10 text-[15px]">
            <div>
              <dt className="text-[13px] text-[#3A4C54]">{copy.claimPack.claimantLabel}</dt>
              <dd className="font-medium text-[#0E1A1F]">{form.claimantName}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#3A4C54]">{copy.claimPack.floodDateLabel}</dt>
              <dd className="font-medium text-[#0E1A1F] fr-tabular">{form.floodDate}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#3A4C54]">{copy.claimPack.addressLabel}</dt>
              <dd className="text-[#0E1A1F]">
                {form.address}, {form.state}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#3A4C54]">{copy.claimPack.phoneLabel}</dt>
              <dd className="text-[#0E1A1F] fr-tabular">{form.phone}</dd>
            </div>
          </dl>

          <div className="mt-3 pt-3 border-t border-[#0E1A1F]/10 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[15px] text-[#3A4C54]">{copy.claimPack.totalLossLabel}</span>
            <span className="text-[20px] font-medium text-[#0E1A1F] fr-tabular">
              {formatRM(totalMinRM)} – {formatRM(totalMaxRM)}
            </span>
          </div>
        </header>

        {/* Routes summary */}
        {claimPack.routes.length > 0 && (
          <section aria-labelledby="doc-routes-heading" className="space-y-2.5">
            <h3 id="doc-routes-heading" className="text-[17px] font-medium text-[#0E1A1F]">
              {copy.claimPack.routesSummaryHeading}
            </h3>
            <div className="space-y-2.5">
              {claimPack.routes.map((route, idx) => (
                <div
                  key={`${route.name}-${idx}`}
                  className="fr-print-avoid-break fr-print-card rounded-[18px] bg-white/65 p-3.5 space-y-1 text-[15px]"
                >
                  <p className="text-[16px] font-medium text-[#0E1A1F]">{route.name}</p>
                  <p className="text-[#0E1A1F]">
                    <span className="text-[#3A4C54]">{copy.claim.whoToContactLabel}: </span>
                    {route.whoToContact}
                  </p>
                  <p className="text-[#0E1A1F]">
                    <span className="text-[#3A4C54]">{copy.claim.howToApplyLabel}: </span>
                    {route.howToApply}
                  </p>
                  <p className="text-[#0E1A1F] fr-tabular">
                    <span className="text-[#3A4C54]">{copy.claim.deadlineLabel}: </span>
                    {route.deadlineText}
                    {route.deadlineDateISO ? ` (${route.deadlineDateISO})` : ''}
                  </p>
                  {route.eligibilityNote && (
                    <p className="text-[#3A4C54]">
                      <span>{copy.claim.eligibilityLabel}: </span>
                      {route.eligibilityNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 1. Cover letter */}
        <section aria-label={copy.claimPack.section1Title}>
          {renderSectionHeader('letter', copy.claimPack.section1Title)}
          <div className={`fr-collapsible-body pt-3 space-y-3 ${openSections.letter ? 'block' : 'hidden'}`}>
            <p className="fr-print-hidden text-[14px] text-[#3A4C54]">
              {copy.claimPack.letterEditableHint}
            </p>

            <div className="fr-print-hidden space-y-2.5">
              <div>
                <label
                  htmlFor="pack-letter-subject"
                  className="block text-[14px] font-medium text-[#3A4C54] mb-1"
                >
                  {copy.claim.subjectLabel}
                </label>
                <input
                  id="pack-letter-subject"
                  type="text"
                  value={letterSubject}
                  onChange={(e) => {
                    const nextSubject = e.target.value;
                    setLetterSubject(nextSubject);
                    onDraftChange?.({
                      coverLetterSubject: nextSubject,
                      coverLetterBody: letterBody,
                      checkedDocs,
                      checkedActions,
                    });
                  }}
                  className="w-full h-[52px] px-4 rounded-full bg-white/80 border border-white text-[16px] font-medium text-[#0E1A1F] focus:border-[#0E1A1F]"
                />
              </div>

              <div>
                <label htmlFor="pack-letter-body" className="sr-only">
                  {copy.claimPack.section1Title}
                </label>
                <textarea
                  id="pack-letter-body"
                  rows={11}
                  value={letterBody}
                  onChange={(e) => {
                    const nextBody = e.target.value;
                    setLetterBody(nextBody);
                    onDraftChange?.({
                      coverLetterSubject: letterSubject,
                      coverLetterBody: nextBody,
                      checkedDocs,
                      checkedActions,
                    });
                  }}
                  className="w-full p-4 rounded-[20px] bg-white/80 border border-white text-[16px] text-[#0E1A1F] leading-[1.6] focus:border-[#0E1A1F]"
                />
              </div>
            </div>

            <div className="hidden print:block space-y-3">
              <p className="font-medium text-[#0E1A1F]">
                {copy.claim.subjectLabel}: {letterSubject}
              </p>
              <div className="whitespace-pre-wrap leading-[1.55] text-[#0E1A1F]">
                {letterBody}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Damage inventory */}
        <section aria-label={copy.claimPack.section2Title}>
          {renderSectionHeader(
            'inventory',
            copy.claimPack.section2Title,
            `${copy.review.totalsItemCount(analysis.items.length)} · ${formatRM(totalMinRM)} – ${formatRM(totalMaxRM)}`,
          )}
          <div className={`fr-collapsible-body pt-3 space-y-4 ${openSections.inventory ? 'block' : 'hidden'}`}>
            <div className="fr-print-table-wrap overflow-x-auto rounded-[18px] bg-white/65 border border-white/85">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#0E1A1F]/10 text-[13px] font-medium text-[#3A4C54]">
                    <th className="py-2.5 px-3">{copy.claimPack.tableItemCol}</th>
                    <th className="py-2.5 px-2">{copy.claimPack.tableDamageCol}</th>
                    <th className="py-2.5 px-3 text-right">{copy.claimPack.tableEstimateCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0E1A1F]/10">
                  {analysis.items.map((item) => {
                    const sourcePhoto =
                      item.photoIndex !== null &&
                      item.photoIndex >= 0 &&
                      item.photoIndex < photos.length
                        ? photos[item.photoIndex]
                        : null;

                    return (
                      <tr key={item.id} className="fr-print-avoid-break align-top">
                        <td className="py-2.5 px-3">
                          <div className="flex items-start gap-2.5">
                            <div className="w-11 h-11 rounded-[12px] bg-white/85 overflow-hidden shrink-0 flex items-center justify-center">
                              <CroppedItemThumbnail
                                photo={sourcePhoto}
                                boundingBox={item.boundingBox}
                                alt={item.name}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[15px] font-medium text-[#0E1A1F] leading-snug">
                                {item.name}
                              </p>
                              <p className="text-[13px] text-[#3A4C54]">{item.room}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-2">{renderDamageBadge(item.damageLevel)}</td>
                        <td className="py-2.5 px-3 text-right text-[14px] font-medium text-[#0E1A1F] fr-tabular whitespace-nowrap">
                          <div>
                            {formatRM(item.estimatedMinRM)}–{formatRM(item.estimatedMaxRM)}
                          </div>
                          <button
                            type="button"
                            onClick={() => openItemEditor(item)}
                            className="fr-print-hidden fr-pressable mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#1F7A8C] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            <span>{copy.claimPack.editItemBtn}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-[#0E1A1F]/20 bg-white/50">
                    <td colSpan={2} className="py-2.5 px-3 text-[15px] font-medium text-[#0E1A1F]">
                      {copy.claimPack.tableTotalLabel}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[15px] font-medium text-[#0E1A1F] fr-tabular whitespace-nowrap">
                      {formatRM(totalMinRM)} – {formatRM(totalMaxRM)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="fr-print-hidden">
              <button
                type="button"
                onClick={() => openItemEditor(null)}
                className="glass-sm fr-pressable h-[42px] px-4 text-[#0E1A1F] text-[14px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ClipboardPlus className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.review.addMissedCta}</span>
              </button>
            </div>

            <ClaimPhotoGallery
              photos={photos}
              items={analysis.items}
              copy={copy}
              renderDamageBadge={renderDamageBadge}
              onEditItem={(item) => openItemEditor(item)}
              onAddItemForPhoto={(photoIndex, room) =>
                openItemEditor(null, { photoIndex, room })
              }
            />
          </div>
        </section>

        {/* 3. Documents checklist */}
        <section aria-label={copy.claimPack.section3Title}>
          {renderSectionHeader(
            'checklist',
            copy.claimPack.section3Title,
            copy.claimPack.checklistProgress(checkedCount, claimPack.documentsChecklist.length),
          )}
          <div className={`fr-collapsible-body pt-3 space-y-2.5 ${openSections.checklist ? 'block' : 'hidden'}`}>
            {claimPack.documentsChecklist.map((doc, idx) => {
              const isChecked = Boolean(checkedDocs[idx]);
              return (
                <label
                  key={`${doc.document}-${idx}`}
                  className="fr-print-avoid-break fr-print-card rounded-[18px] bg-white/55 p-3 flex items-start gap-3 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleDocument(idx)}
                    className="fr-print-hidden mt-1 w-5 h-5 accent-[#0E1A1F] shrink-0 cursor-pointer"
                  />
                  <span
                    aria-hidden="true"
                    className={`hidden print:inline-flex mt-0.5 w-4 h-4 rounded-[4px] border items-center justify-center shrink-0 ${
                      isChecked
                        ? 'bg-[#0E1A1F] border-[#0E1A1F] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#0E1A1F]/40 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-[16px] font-medium leading-snug ${
                        isChecked ? 'line-through text-[#3A4C54]' : 'text-[#0E1A1F]'
                      }`}
                    >
                      {doc.document}
                    </p>
                    <p className="mt-0.5 text-[14px] text-[#3A4C54]">{doc.why}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* 4. Action plan */}
        <section aria-label={copy.claimPack.section4Title}>
          {renderSectionHeader(
            'actions',
            copy.claimPack.section4Title,
            copy.claimPack.actionsProgress(checkedActionsCount, claimPack.actionPlan.length),
          )}
          <div className={`fr-collapsible-body pt-3 space-y-4 ${openSections.actions ? 'block' : 'hidden'}`}>
            {groupedActions.map((group) => {
              const headerColor =
                group.urgency === 'Today'
                  ? 'text-[#C23B3B]'
                  : group.urgency === 'This week'
                    ? 'text-[#B7791F]'
                    : 'text-[#3A4C54]';

              return (
                <div key={group.urgency} className="space-y-2">
                  <h3 className={`text-[16px] font-medium inline-flex items-center gap-1.5 ${headerColor}`}>
                    <CalendarClock className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{group.label}</span>
                  </h3>
                  <div className="space-y-2">
                    {group.items.map(({ step, index }) => {
                      const isDone = Boolean(checkedActions[index]);
                      return (
                        <label
                          key={`${step.title}-${index}`}
                          className="fr-print-avoid-break fr-print-card rounded-[18px] bg-white/60 p-3.5 flex items-start gap-3 cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => toggleActionStep(index)}
                            className="fr-print-hidden mt-1 w-5 h-5 accent-[#0E1A1F] shrink-0 cursor-pointer"
                          />
                          <span
                            aria-hidden="true"
                            className={`hidden print:inline-flex mt-0.5 w-4 h-4 rounded-[4px] border items-center justify-center shrink-0 ${
                              isDone
                                ? 'bg-[#0E1A1F] border-[#0E1A1F] text-[#FFFFFF]'
                                : 'bg-[#FFFFFF] border-[#0E1A1F]/40 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" strokeWidth={2.5} />
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-[16px] font-medium leading-snug ${
                                isDone ? 'line-through text-[#3A4C54]' : 'text-[#0E1A1F]'
                              }`}
                            >
                              {step.title}
                            </p>
                            <p className="mt-1 text-[14px] text-[#3A4C54] leading-[1.5]">
                              {step.detail}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Sources */}
        <section aria-label={copy.claimPack.section5Title}>
          {renderSectionHeader('sources', copy.claimPack.section5Title)}
          <div className={`fr-collapsible-body pt-3 ${openSections.sources ? 'block' : 'hidden'}`}>
            {sources.length === 0 ? (
              <p className="text-[15px] text-[#3A4C54]">{copy.claimPack.noSourcesNote}</p>
            ) : (
              <ul className="space-y-2">
                {sources.map((source) => (
                  <li key={source.url} className="fr-print-avoid-break">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fr-pressable fr-print-card min-h-[42px] px-3.5 py-2 rounded-full print:rounded-[10px] bg-white/75 border border-white/85 text-[#1F7A8C] text-[14px] font-medium inline-flex items-start sm:items-center gap-2 max-w-full print:w-full print:text-[#0E1A1F]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1 sm:mt-0" strokeWidth={1.75} aria-hidden="true" />
                      <span className="min-w-0 flex flex-col">
                        <span className="truncate print:whitespace-normal">{source.title}</span>
                        <span className="hidden print:block text-[11px] font-normal text-[#3A4C54] break-all">
                          {source.url}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </article>

      {activeTab === 'document' && (
        <FloodSafetyGuide copy={copy} analysis={analysis} />
      )}

      <div className="fr-print-hidden lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onEditDetails}
          className="glass-sm fr-pressable w-full h-[52px] px-5 text-[#0E1A1F] font-medium text-[16px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{copy.claim.editDetailsCta}</span>
        </button>

        <button
          type="button"
          onClick={onBackToHome}
          className="glass-sm fr-pressable w-full h-[52px] px-5 text-[#0E1A1F] font-medium text-[16px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{copy.backToHomeCta}</span>
        </button>
      </div>

      {/* Floating .glass bottom action bar (<1024px) */}
      <div className="fr-print-hidden lg:hidden fixed bottom-4 left-4 right-4 z-30 pointer-events-none">
        <div className="glass max-w-[448px] sm:max-w-[656px] mx-auto p-2 pointer-events-auto">
          <div className="grid grid-cols-5 gap-1">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveClick}
              className={`fr-pressable h-[56px] px-1 min-w-0 rounded-full font-medium text-[11px] sm:text-[13px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap ${
                isSaved
                  ? 'bg-[#2E7D5B] text-[#FFFFFF]'
                  : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.claimPack.savedBtn}</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.claimPack.saveBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="fr-pressable h-[56px] px-1 min-w-0 rounded-full bg-[#0E1A1F] text-[#FFFFFF] font-medium text-[11px] sm:text-[13px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claimPack.pdfBtn}</span>
            </button>

            {calendarEvents.length === 1 ? (
              <a
                href={calendarEvents[0].url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => toast.success(copy.toast.calendarOpened)}
                className="fr-pressable h-[56px] px-1 min-w-0 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] font-medium text-[11px] sm:text-[13px] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claimPack.calendarBtn}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setIsCalendarSheetOpen(true)}
                className="fr-pressable h-[56px] px-1 min-w-0 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] font-medium text-[11px] sm:text-[13px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claimPack.calendarBtn}</span>
              </button>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="fr-pressable h-[56px] px-1 min-w-0 rounded-full bg-white/75 border border-white/85 text-[#0E1A1F] font-medium text-[11px] sm:text-[13px] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claimPack.whatsappBtn}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyLetter}
              className={`fr-pressable h-[56px] px-1 min-w-0 rounded-full font-medium text-[11px] sm:text-[13px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap ${
                copied
                  ? 'bg-[#2E7D5B] text-[#FFFFFF]'
                  : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.claimPack.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.claimPack.copyBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Multiple deadlines Google Calendar picker: bottom sheet on mobile/tablet, centered modal on desktop */}
      {isCalendarSheetOpen && (
        <div
          className="fr-print-hidden fixed inset-0 z-50 flex items-end lg:items-center justify-center lg:p-6 bg-[#0E1A1F]/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-sheet-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsCalendarSheetOpen(false);
            }
          }}
        >
          <div className="glass fr-sheet-up w-full max-w-[480px] rounded-t-[28px] rounded-b-none lg:rounded-[28px] p-5 pb-7 space-y-4">
            <div className="flex flex-col items-center">
              <div className="lg:hidden w-10 h-1 rounded-full bg-[#0E1A1F]/20 mb-3" aria-hidden="true" />
              <div className="w-full flex items-start justify-between gap-3">
                <div>
                  <h2 id="calendar-sheet-title" className="text-[20px] font-medium text-[#0E1A1F]">
                    {copy.claimPack.calendarSheetTitle}
                  </h2>
                  <p className="text-[15px] text-[#3A4C54] mt-0.5">
                    {copy.claimPack.calendarSheetSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCalendarSheetOpen(false)}
                  className="glass-sm fr-pressable h-[42px] px-3.5 text-[#0E1A1F] text-[15px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.review.sheet.closeLabel}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {calendarEvents.map((ev) => (
                <a
                  key={ev.id}
                  href={ev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setIsCalendarSheetOpen(false);
                    toast.success(copy.toast.calendarOpened);
                  }}
                  className="fr-pressable w-full min-h-[56px] px-4 py-3 rounded-[20px] bg-white/75 border border-white/85 text-[#0E1A1F] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[16px] font-medium truncate">{ev.title}</p>
                    <p className="text-[14px] text-[#3A4C54] fr-tabular">{ev.dateLabel}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1F7A8C] shrink-0">
                    <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{copy.claimPack.addToCalendarBtn}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      <ItemEditSheet
        isOpen={isEditSheetOpen}
        item={editingItem}
        defaultRoom={editorPhotoContext?.room ?? photos[0]?.room ?? 'Living room'}
        defaultPhotoIndex={editorPhotoContext?.photoIndex ?? null}
        copy={copy}
        onClose={closeItemEditor}
        onSave={handleSaveEditedItem}
        onDelete={handleDeleteEditedItem}
      />
    </div>
  );
}
