import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Circle,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import {
  AnalysisResult,
  AppStep,
  ClaimFormData,
  ClaimPackResult,
  DamagedItem,
  GroundingSource,
  InitialClaimEstimate,
  ItemEditHistoryEntry,
  UploadedPhoto,
} from '../types/flood';
import { ClaimPackView } from './ClaimPackView';
import { StepProgress } from './StepProgress';

export type AgentStageStatus = 'pending' | 'active' | 'done';

export interface AgentProgressState {
  stage1: AgentStageStatus;
  stage2: AgentStageStatus;
  stage3: AgentStageStatus;
}

interface ClaimResearchScreenProps {
  copy: CopyBundle;
  form: ClaimFormData;
  photos: UploadedPhoto[];
  analysis: AnalysisResult;
  isRunning: boolean;
  progress: AgentProgressState;
  sources: GroundingSource[];
  claimPack: ClaimPackResult | null;
  error: string | null;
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
  onRetry: () => void;
  onEditDetails: () => void;
  onBackToHome: () => void;
  onNavigateStep: (step: Exclude<AppStep, 'landing'>) => void;
}

export function ClaimResearchScreen({
  copy,
  form,
  photos,
  analysis,
  isRunning,
  progress,
  sources,
  claimPack,
  error,
  initialCheckedDocs,
  initialCheckedActions,
  editHistory,
  initialEstimate,
  isSaved,
  isSaving,
  onSavePack,
  onDraftChange,
  onUpdateItems,
  onRetry,
  onEditDetails,
  onBackToHome,
  onNavigateStep,
}: ClaimResearchScreenProps) {
  function renderChecklistItem(label: string, status: AgentStageStatus) {
    return (
      <li className="flex items-center gap-3 py-1.5">
        {status === 'done' ? (
          <span className="w-8 h-8 rounded-full bg-[#0E1A1F] text-[#FFFFFF] inline-flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
        ) : status === 'active' ? (
          <span className="w-8 h-8 rounded-full bg-white/75 text-[#1F7A8C] inline-flex items-center justify-center shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          </span>
        ) : (
          <span className="w-8 h-8 rounded-full border border-[#0E1A1F]/25 bg-white/40 text-[#3A4C54] inline-flex items-center justify-center shrink-0">
            <Circle className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
        <span
          className={`text-[17px] leading-snug ${
            status === 'pending'
              ? 'text-[#3A4C54] font-normal'
              : 'text-[#0E1A1F] font-medium'
          }`}
        >
          {label}
          {status === 'done' ? ' ✓' : ''}
        </span>
      </li>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <main className="fr-print-main flex-1 fr-container pt-2 pb-32 lg:pb-12 space-y-4">
        <div className="fr-print-hidden">
          <StepProgress
            currentStep="claim"
            copy={copy}
            onSelectStep={(step) => {
              if (!isRunning && (step === 'scan' || step === 'review')) {
                onNavigateStep(step);
              }
            }}
          />
        </div>

        {isRunning && (
          <section aria-live="polite" className="max-w-[800px] mx-auto space-y-4">
            <div className="glass fr-fade-up p-5 space-y-3">
              <h2 className="text-[clamp(18px,2.2vw,22px)] font-medium text-[#0E1A1F]">
                {copy.claim.progressTitle}
              </h2>

              <ol className="space-y-2">
                {renderChecklistItem(copy.claim.stage1Label(form.state), progress.stage1)}
                {renderChecklistItem(copy.claim.stage2Label, progress.stage2)}
                {renderChecklistItem(copy.claim.stage3Label, progress.stage3)}
              </ol>
            </div>

            {sources.length > 0 && (
              <div className="glass fr-fade-up p-5 space-y-3">
                <h3 className="text-[17px] font-medium text-[#0E1A1F] inline-flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#1F7A8C] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.claim.sourcesHeading}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sources.map((source) => (
                    <a
                      key={source.url}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fr-pressable min-h-[42px] px-3.5 py-2 rounded-full bg-white/70 border border-white/85 text-[#1F7A8C] text-[14px] font-medium inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span className="max-w-[220px] truncate">{source.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Skeleton preview of the upcoming Claim Pack document */}
            <div className="glass p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#0E1A1F]/10">
                <div className="space-y-2">
                  <div className="fr-skeleton h-4 w-24 rounded-full" />
                  <div className="fr-skeleton h-6 w-52 rounded-[10px]" />
                </div>
                <div className="fr-skeleton h-5 w-24 rounded-full" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="fr-skeleton h-14 rounded-[16px]" />
                <div className="fr-skeleton h-14 rounded-[16px]" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="fr-skeleton h-4 w-36 rounded-full" />
                <div className="fr-skeleton h-28 w-full rounded-[18px]" />
              </div>
            </div>
          </section>
        )}

        {!isRunning && error && (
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
                  {copy.claim.errorTitle}
                </h2>
                <p className="mt-1.5 text-[16px] text-[#FFFFFF]/95 leading-[1.5]">
                  {error}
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
                <span>{copy.claim.retryCta}</span>
              </button>
              <button
                type="button"
                onClick={onEditDetails}
                className="fr-pressable h-[52px] px-5 rounded-full bg-white/20 text-[#FFFFFF] font-medium text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claim.editDetailsCta}</span>
              </button>
            </div>
          </section>
        )}

        {!isRunning && !error && claimPack && (
          <ClaimPackView
            copy={copy}
            form={form}
            photos={photos}
            analysis={analysis}
            claimPack={claimPack}
            sources={sources}
            initialCheckedDocs={initialCheckedDocs}
            initialCheckedActions={initialCheckedActions}
            editHistory={editHistory}
            initialEstimate={initialEstimate}
            isSaved={isSaved}
            isSaving={isSaving}
            onSavePack={onSavePack}
            onDraftChange={onDraftChange}
            onUpdateItems={onUpdateItems}
            onEditDetails={onEditDetails}
            onBackToHome={onBackToHome}
          />
        )}
      </main>
    </div>
  );
}
