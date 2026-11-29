import { useEffect, useRef, useState } from 'react';
import { ClaimFormScreen } from './components/ClaimFormScreen';
import {
  AgentProgressState,
  ClaimResearchScreen,
} from './components/ClaimResearchScreen';
import { LandingScreen } from './components/LandingScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ScanScreen } from './components/ScanScreen';
import { Toaster } from './components/Toaster';
import { TopBar } from './components/TopBar';
import { useToast } from './hooks/useToast';
import { COPY } from './i18n/copy';
import {
  AnalysisResult,
  AppStep,
  ClaimFormData,
  ClaimPackResult,
  DamagedItem,
  GroundingSource,
  InitialClaimEstimate,
  ItemEditHistoryEntry,
  Language,
  OutputLanguage,
  RoomType,
  SavedClaimPack,
  UploadedPhoto,
} from './types/flood';
import { analyseFloodPhotos } from './utils/analysePhotos';
import { draftClaimPack, researchFloodClaim } from './utils/claimAgent';
import {
  buildDemoAnalysis,
  buildDemoClaimPack,
  buildDemoFormDefaults,
} from './utils/demoData';
import {
  CachedClaimResponse,
  CacheHitSource,
  buildClaimCacheKey,
  isDebugFlagEnabled,
  isNoCacheEnabled,
  readLocalCache,
  writeLocalCache,
} from './utils/responseCache';
import { loadSampleFloodPhotos } from './utils/samplePhotos';
import {
  deleteSavedClaimPack,
  listSavedClaimPacks,
  saveClaimPackRecord,
} from './utils/savedClaimPacks';

const LANG_ATTR: Record<Language, string> = {
  EN: 'en',
  BM: 'ms',
  ZH: 'zh-Hans',
};

const DEFAULT_OUTPUT_LANGUAGE: Record<Language, OutputLanguage> = {
  EN: 'English',
  BM: 'Bahasa Melayu',
  ZH: '中文',
};

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const LANGUAGE_STORAGE_KEY = 'banjir_ai_language';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'EN' || saved === 'BM' || saved === 'ZH') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'EN';
}

export default function App() {
  const [step, setStep] = useState<AppStep>('landing');
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [isLoadingSamples, setIsLoadingSamples] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisRunId, setAnalysisRunId] = useState(0);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [claimView, setClaimView] = useState<'form' | 'agent'>('form');
  const [claimForm, setClaimForm] = useState<ClaimFormData>(() => ({
    claimantName: '',
    address: '',
    state: 'Selangor',
    floodDate: getTodayDateString(),
    phone: '',
    claimRoutes: ['Government flood aid'],
    insurerName: '',
    outputLanguage: 'English',
  }));

  const [isAgentRunning, setIsAgentRunning] = useState(false);
  const [agentProgress, setAgentProgress] = useState<AgentProgressState>({
    stage1: 'pending',
    stage2: 'pending',
    stage3: 'pending',
  });
  const [researchSources, setResearchSources] = useState<GroundingSource[]>([]);
  const [researchFallbackNotice, setResearchFallbackNotice] = useState(false);
  const [claimPack, setClaimPack] = useState<ClaimPackResult | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const [savedPacks, setSavedPacks] = useState<SavedClaimPack[]>([]);
  const [currentSavedPackId, setCurrentSavedPackId] = useState<string | null>(null);
  const [initialCheckedDocs, setInitialCheckedDocs] = useState<Record<number, boolean>>({});
  const [initialCheckedActions, setInitialCheckedActions] = useState<Record<number, boolean>>({});
  const [isSavingPack, setIsSavingPack] = useState(false);
  const [itemEditHistory, setItemEditHistory] = useState<ItemEditHistoryEntry[]>([]);
  const [initialEstimate, setInitialEstimate] = useState<InitialClaimEstimate | null>(null);

  const [debugCacheSource, setDebugCacheSource] = useState<CacheHitSource | null>(null);
  const isDebugMode = isDebugFlagEnabled();

  const analysisInFlightRef = useRef(false);
  const claimInFlightRef = useRef(false);

  const copy = COPY[language];
  const toast = useToast();

  useEffect(() => {
    let active = true;
    listSavedClaimPacks()
      .then((packs) => {
        if (active) setSavedPacks(packs);
      })
      .catch(() => {
        // Ignore storage read errors
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANG_ATTR[language];
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors
    }
  }, [language]);

  // Pointer specular tracking on .glass and .glass-sm elements (desktop/mouse only, rAF-throttled)
  useEffect(() => {
    let rafId = 0;
    let pendingTarget: HTMLElement | null = null;
    let pendingX = 0;
    let pendingY = 0;

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType === 'touch') return;
      const target = e.target as HTMLElement | null;
      const glassEl = target?.closest('.glass, .glass-sm') as HTMLElement | null;
      if (!glassEl) return;

      const rect = glassEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      pendingTarget = glassEl;
      pendingX = ((e.clientX - rect.left) / rect.width) * 100;
      pendingY = ((e.clientY - rect.top) / rect.height) * 100;

      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          if (pendingTarget) {
            pendingTarget.style.setProperty('--mx', `${pendingX.toFixed(1)}%`);
            pendingTarget.style.setProperty('--my', `${pendingY.toFixed(1)}%`);
          }
        });
      }
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  function createEmptyClaimForm(lang: Language): ClaimFormData {
    return {
      claimantName: '',
      address: '',
      state: 'Selangor',
      floodDate: getTodayDateString(),
      phone: '',
      claimRoutes: ['Government flood aid'],
      insurerName: '',
      outputLanguage: DEFAULT_OUTPUT_LANGUAGE[lang],
    };
  }

  function handleAddPhotos(newPhotos: UploadedPhoto[]) {
    setIsDemoMode(false);
    setPhotos((prev) => [...prev, ...newPhotos]);
    setAnalysis(null);
    setAnalysisError(null);
    setClaimPack(null);
    setCurrentSavedPackId(null);
    setInitialCheckedDocs({});
    setInitialCheckedActions({});
    setItemEditHistory([]);
    setInitialEstimate(null);
  }

  function handleRemovePhoto(id: string) {
    setIsDemoMode(false);
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
    setAnalysis(null);
    setAnalysisError(null);
    setClaimPack(null);
    setCurrentSavedPackId(null);
    setInitialCheckedDocs({});
    setInitialCheckedActions({});
    setItemEditHistory([]);
    setInitialEstimate(null);
  }

  function handleUpdatePhotoRoom(id: string, room: RoomType) {
    setPhotos((prev) =>
      prev.map((photo) => (photo.id === id ? { ...photo, room } : photo)),
    );
    setAnalysis(null);
    setAnalysisError(null);
    setClaimPack(null);
    setCurrentSavedPackId(null);
    setInitialCheckedDocs({});
    setInitialCheckedActions({});
    setItemEditHistory([]);
    setInitialEstimate(null);
  }

  function navigateTo(nextStep: AppStep) {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleGoHome() {
    navigateTo('landing');
  }

  function handleStartScanning() {
    if (isDemoMode) {
      setIsDemoMode(false);
      setPhotos([]);
      setAnalysis(null);
      setAnalysisError(null);
      setClaimPack(null);
      setResearchSources([]);
      setClaimForm(createEmptyClaimForm(language));
      setCurrentSavedPackId(null);
      setInitialCheckedDocs({});
      setInitialCheckedActions({});
      setItemEditHistory([]);
      setInitialEstimate(null);
    }
    navigateTo('scan');
  }

  async function handleTrySamplePhotos() {
    if (isLoadingSamples) return;
    setIsLoadingSamples(true);
    setSampleError(null);
    try {
      const samplePhotos = await loadSampleFloodPhotos();
      setIsDemoMode(true);
      setPhotos(samplePhotos);
      setAnalysis(null);
      setAnalysisError(null);
      setClaimPack(null);
      setResearchSources([]);
      setClaimForm(buildDemoFormDefaults(language, getTodayDateString()));
      setCurrentSavedPackId(null);
      setInitialCheckedDocs({});
      setInitialCheckedActions({});
      setItemEditHistory([]);
      setInitialEstimate(null);
      navigateTo('scan');
    } catch {
      setSampleError(copy.landing.samplesError);
      toast.error(copy.landing.samplesError, {
        onRetry: () => void handleTrySamplePhotos(),
        retryLabel: copy.review.retryCta,
      });
    } finally {
      setIsLoadingSamples(false);
    }
  }

  function handleHeaderBack() {
    if (step === 'scan') {
      navigateTo('landing');
    } else if (step === 'review') {
      navigateTo('scan');
    } else if (step === 'claim') {
      if (claimView === 'agent' && !isAgentRunning) {
        setClaimView('form');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        navigateTo('review');
      }
    }
  }

  async function runAnalysis() {
    if (photos.length === 0 || isAnalysing || analysisInFlightRef.current) return;

    analysisInFlightRef.current = true;
    navigateTo('review');
    setIsAnalysing(true);
    setAnalysisError(null);

    try {
      if (isDemoMode) {
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        await new Promise((resolve) =>
          window.setTimeout(resolve, prefersReduced ? 120 : 1400),
        );
        const demoResult = buildDemoAnalysis(language, photos);
        const baseMin = demoResult.items.reduce((sum, it) => sum + it.estimatedMinRM, 0);
        const baseMax = demoResult.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
        setAnalysis(demoResult);
        setAnalysisRunId((prev) => prev + 1);
        setClaimPack(null);
        setItemEditHistory([]);
        setInitialEstimate({
          minRM: baseMin,
          maxRM: baseMax,
          itemCount: demoResult.items.length,
          recordedAt: new Date().toISOString(),
        });
        setDebugCacheSource('cached');
        return;
      }

      const outcome = await analyseFloodPhotos(photos, language);
      const baseMin = outcome.result.items.reduce((sum, it) => sum + it.estimatedMinRM, 0);
      const baseMax = outcome.result.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
      setAnalysis(outcome.result);
      setAnalysisRunId((prev) => prev + 1);
      setClaimPack(null);
      setItemEditHistory([]);
      setInitialEstimate({
        minRM: baseMin,
        maxRM: baseMax,
        itemCount: outcome.result.items.length,
        recordedAt: new Date().toISOString(),
      });
      setDebugCacheSource(outcome.cacheSource);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : copy.review.errorFallback;
      setAnalysisError(message);
      toast.error(message, {
        onRetry: () => void runAnalysis(),
        retryLabel: copy.review.retryCta,
      });
    } finally {
      analysisInFlightRef.current = false;
      setIsAnalysing(false);
    }
  }

  function handleUpdateItems(nextItems: DamagedItem[]) {
    if (!analysis) return;

    const prevMap = new Map<string, DamagedItem>(
      analysis.items.map((item) => [item.id, item]),
    );
    const nextMap = new Map<string, DamagedItem>(
      nextItems.map((item) => [item.id, item]),
    );

    const claimTotalMinRM = nextItems.reduce((sum, it) => sum + it.estimatedMinRM, 0);
    const claimTotalMaxRM = nextItems.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
    const timestamp = new Date().toISOString();
    const newEntries: ItemEditHistoryEntry[] = [];

    for (const nextItem of nextItems) {
      const prevItem = prevMap.get(nextItem.id);
      if (!prevItem) {
        newEntries.push({
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp,
          itemId: nextItem.id,
          itemName: nextItem.name,
          room: nextItem.room,
          action: 'added',
          previousMinRM: null,
          previousMaxRM: null,
          newMinRM: nextItem.estimatedMinRM,
          newMaxRM: nextItem.estimatedMaxRM,
          previousDamageLevel: null,
          newDamageLevel: nextItem.damageLevel,
          claimTotalMinRM,
          claimTotalMaxRM,
        });
        continue;
      }

      const valuationChanged =
        prevItem.estimatedMinRM !== nextItem.estimatedMinRM ||
        prevItem.estimatedMaxRM !== nextItem.estimatedMaxRM;
      const damageChanged = prevItem.damageLevel !== nextItem.damageLevel;

      if (valuationChanged || damageChanged) {
        newEntries.push({
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp,
          itemId: nextItem.id,
          itemName: nextItem.name,
          room: nextItem.room,
          action: 'edited',
          previousMinRM: prevItem.estimatedMinRM,
          previousMaxRM: prevItem.estimatedMaxRM,
          newMinRM: nextItem.estimatedMinRM,
          newMaxRM: nextItem.estimatedMaxRM,
          previousDamageLevel: prevItem.damageLevel,
          newDamageLevel: nextItem.damageLevel,
          claimTotalMinRM,
          claimTotalMaxRM,
        });
      }
    }

    for (const prevItem of analysis.items) {
      if (!nextMap.has(prevItem.id)) {
        newEntries.push({
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp,
          itemId: prevItem.id,
          itemName: prevItem.name,
          room: prevItem.room,
          action: 'deleted',
          previousMinRM: prevItem.estimatedMinRM,
          previousMaxRM: prevItem.estimatedMaxRM,
          newMinRM: null,
          newMaxRM: null,
          previousDamageLevel: prevItem.damageLevel,
          newDamageLevel: null,
          claimTotalMinRM,
          claimTotalMaxRM,
        });
      }
    }

    const updatedAnalysis: AnalysisResult = { ...analysis, items: nextItems };
    setAnalysis(updatedAnalysis);

    const updatedHistory =
      newEntries.length > 0 ? [...itemEditHistory, ...newEntries] : itemEditHistory;
    if (newEntries.length > 0) {
      setItemEditHistory(updatedHistory);
    }

    if (currentSavedPackId && claimPack) {
      const existingSaved = savedPacks.find((p) => p.id === currentSavedPackId);
      if (existingSaved) {
        const syncedRecord: SavedClaimPack = {
          ...existingSaved,
          savedAt: timestamp,
          analysis: updatedAnalysis,
          editHistory: updatedHistory,
          initialEstimate: existingSaved.initialEstimate ?? initialEstimate ?? undefined,
        };
        void saveClaimPackRecord(syncedRecord)
          .then(() => {
            setSavedPacks((prev) => [
              syncedRecord,
              ...prev.filter((p) => p.id !== currentSavedPackId),
            ]);
            toast.success(copy.toast.autoSaved, {
              throttleKey: 'autosave',
              throttleMs: 10000,
            });
          })
          .catch(() => {
            toast.error(copy.toast.saveFailed, {
              onRetry: () => {
                void saveClaimPackRecord(syncedRecord)
                  .then(() => {
                    setSavedPacks((prev) => [
                      syncedRecord,
                      ...prev.filter((p) => p.id !== currentSavedPackId),
                    ]);
                    toast.success(copy.toast.packSaved);
                  })
                  .catch(() => {
                    toast.error(copy.toast.saveFailed);
                  });
              },
              retryLabel: copy.review.retryCta,
            });
          });
      }
    }
  }

  function handleOpenClaimStep() {
    setClaimForm((prev) => {
      if (isDemoMode && !prev.claimantName.trim()) {
        return buildDemoFormDefaults(language, prev.floodDate || getTodayDateString());
      }
      return {
        ...prev,
        outputLanguage: prev.claimantName ? prev.outputLanguage : DEFAULT_OUTPUT_LANGUAGE[language],
      };
    });
    setClaimView(claimPack ? 'agent' : 'form');
    navigateTo('claim');
  }

  function isValidCachedClaim(val: unknown): val is CachedClaimResponse {
    if (!val || typeof val !== 'object') return false;
    const obj = val as Record<string, unknown>;
    const cp = obj.claimPack as Partial<ClaimPackResult> | undefined;
    return Boolean(
      cp &&
        Array.isArray(cp.routes) &&
        Array.isArray(cp.documentsChecklist) &&
        Array.isArray(cp.actionPlan) &&
        cp.coverLetter &&
        typeof cp.coverLetter.subject === 'string' &&
        typeof cp.coverLetter.body === 'string' &&
        Array.isArray(obj.sources) &&
        typeof obj.researchFallbackNotice === 'boolean',
    );
  }

  async function runClaimAgent() {
    if (!analysis || isAgentRunning || claimInFlightRef.current) return;

    claimInFlightRef.current = true;
    setClaimView('agent');
    navigateTo('claim');
    setIsAgentRunning(true);
    setClaimError(null);
    setResearchFallbackNotice(false);
    setResearchSources([]);
    setClaimPack(null);
    setCurrentSavedPackId(null);
    setInitialCheckedDocs({});
    setInitialCheckedActions({});
    setAgentProgress({
      stage1: 'active',
      stage2: 'pending',
      stage3: 'pending',
    });

    try {
      if (isDemoMode) {
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const stepDelay = prefersReduced ? 60 : 320;
        const { claimPack: demoPack, sources: demoSources } = buildDemoClaimPack(
          claimForm,
          analysis,
        );
        await new Promise((r) => window.setTimeout(r, stepDelay));
        setResearchSources(demoSources);
        setAgentProgress({ stage1: 'done', stage2: 'active', stage3: 'pending' });
        await new Promise((r) => window.setTimeout(r, stepDelay));
        setAgentProgress({ stage1: 'done', stage2: 'done', stage3: 'active' });
        await new Promise((r) => window.setTimeout(r, stepDelay));
        setAgentProgress({ stage1: 'done', stage2: 'done', stage3: 'done' });
        setClaimPack(demoPack);
        setDebugCacheSource('cached');
        return;
      }

      const cacheKey = await buildClaimCacheKey(claimForm, analysis);
      if (!isNoCacheEnabled()) {
        const cached = readLocalCache<CachedClaimResponse>(cacheKey, isValidCachedClaim);
        if (cached) {
          await new Promise((r) => window.setTimeout(r, 350));
          setResearchSources(cached.sources);
          setResearchFallbackNotice(cached.researchFallbackNotice);
          setAgentProgress({ stage1: 'done', stage2: 'active', stage3: 'pending' });
          await new Promise((r) => window.setTimeout(r, 350));
          setAgentProgress({ stage1: 'done', stage2: 'done', stage3: 'active' });
          await new Promise((r) => window.setTimeout(r, 350));
          setAgentProgress({ stage1: 'done', stage2: 'done', stage3: 'done' });
          setClaimPack(cached.claimPack);
          setDebugCacheSource('cached');
          return;
        }
      }

      const stageTimer = window.setTimeout(() => {
        setAgentProgress((prev) =>
          prev.stage2 === 'pending'
            ? { ...prev, stage1: 'done', stage2: 'active' }
            : prev,
        );
      }, 2200);

      let researchText: string | null = null;
      let fetchedSources: GroundingSource[] = [];
      let usedFallbackNotice = false;

      try {
        const researchResult = await researchFloodClaim(claimForm);
        researchText = researchResult.researchText;
        fetchedSources = researchResult.sources;
        setResearchSources(fetchedSources);
      } catch {
        researchText = null;
        usedFallbackNotice = true;
        setResearchFallbackNotice(true);
      } finally {
        window.clearTimeout(stageTimer);
      }

      setAgentProgress({
        stage1: 'done',
        stage2: 'done',
        stage3: 'active',
      });

      const pack = await draftClaimPack({
        form: claimForm,
        analysis,
        researchText,
      });

      setAgentProgress({
        stage1: 'done',
        stage2: 'done',
        stage3: 'done',
      });
      setClaimPack(pack);
      setDebugCacheSource('live');

      writeLocalCache(cacheKey, {
        claimPack: pack,
        sources: fetchedSources,
        researchFallbackNotice: usedFallbackNotice,
      } satisfies CachedClaimResponse);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : copy.review.errorFallback;
      setClaimError(message);
      toast.error(message, {
        onRetry: () => void runClaimAgent(),
        retryLabel: copy.claim.retryCta,
      });
    } finally {
      claimInFlightRef.current = false;
      setIsAgentRunning(false);
    }
  }

  async function handleSaveClaimPack(payload: {
    coverLetterSubject: string;
    coverLetterBody: string;
    checkedDocs: Record<number, boolean>;
    checkedActions: Record<number, boolean>;
  }) {
    if (!analysis || !claimPack || isSavingPack) return;
    setIsSavingPack(true);
    try {
      const packId =
        currentSavedPackId ?? `pack-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const record: SavedClaimPack = {
        id: packId,
        savedAt: new Date().toISOString(),
        form: claimForm,
        photos,
        analysis,
        claimPack: {
          ...claimPack,
          coverLetter: {
            subject: payload.coverLetterSubject,
            body: payload.coverLetterBody,
          },
        },
        sources: researchSources,
        researchFallbackNotice,
        checkedDocs: payload.checkedDocs,
        checkedActions: payload.checkedActions,
        editHistory: itemEditHistory,
        initialEstimate: initialEstimate ?? undefined,
      };
      await saveClaimPackRecord(record);
      setCurrentSavedPackId(packId);
      setSavedPacks((prev) => [record, ...prev.filter((p) => p.id !== packId)]);
      toast.success(copy.toast.packSaved);
    } catch {
      toast.error(copy.toast.saveFailed, {
        onRetry: () => void handleSaveClaimPack(payload),
        retryLabel: copy.review.retryCta,
      });
    } finally {
      setIsSavingPack(false);
    }
  }

  function handleDraftChange(payload: {
    coverLetterSubject: string;
    coverLetterBody: string;
    checkedDocs: Record<number, boolean>;
    checkedActions: Record<number, boolean>;
    silentToast?: boolean;
  }) {
    if (!currentSavedPackId || !analysis || !claimPack) return;
    const record: SavedClaimPack = {
      id: currentSavedPackId,
      savedAt: new Date().toISOString(),
      form: claimForm,
      photos,
      analysis,
      claimPack: {
        ...claimPack,
        coverLetter: {
          subject: payload.coverLetterSubject,
          body: payload.coverLetterBody,
        },
      },
      sources: researchSources,
      researchFallbackNotice,
      checkedDocs: payload.checkedDocs,
      checkedActions: payload.checkedActions,
      editHistory: itemEditHistory,
      initialEstimate: initialEstimate ?? undefined,
    };
    void saveClaimPackRecord(record)
      .then(() => {
        setSavedPacks((prev) => [record, ...prev.filter((p) => p.id !== currentSavedPackId)]);
        if (!payload.silentToast) {
          toast.success(copy.toast.autoSaved, {
            throttleKey: 'autosave',
            throttleMs: 10000,
          });
        }
      })
      .catch(() => {
        toast.error(copy.toast.saveFailed, {
          onRetry: () => handleDraftChange(payload),
          retryLabel: copy.review.retryCta,
        });
      });
  }

  function handleOpenSavedPack(pack: SavedClaimPack) {
    const packMin = pack.analysis.items.reduce((sum, it) => sum + it.estimatedMinRM, 0);
    const packMax = pack.analysis.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
    setIsDemoMode(false);
    setClaimForm(pack.form);
    setPhotos(pack.photos);
    setAnalysis(pack.analysis);
    setAnalysisError(null);
    setAnalysisRunId((prev) => prev + 1);
    setResearchSources(pack.sources);
    setResearchFallbackNotice(pack.researchFallbackNotice);
    setInitialCheckedDocs(pack.checkedDocs ?? {});
    setInitialCheckedActions(pack.checkedActions ?? {});
    setItemEditHistory(pack.editHistory ?? []);
    setInitialEstimate(
      pack.initialEstimate ?? {
        minRM: packMin,
        maxRM: packMax,
        itemCount: pack.analysis.items.length,
        recordedAt: pack.savedAt,
      },
    );
    setClaimPack({ ...pack.claimPack });
    setClaimError(null);
    setCurrentSavedPackId(pack.id);
    setAgentProgress({ stage1: 'done', stage2: 'done', stage3: 'done' });
    setClaimView('agent');
    navigateTo('claim');
  }

  async function handleDeleteSavedPack(id: string) {
    try {
      await deleteSavedClaimPack(id);
      setSavedPacks((prev) => prev.filter((p) => p.id !== id));
      if (currentSavedPackId === id) {
        setCurrentSavedPackId(null);
      }
    } catch {
      toast.error(copy.toast.saveFailed, {
        onRetry: () => void handleDeleteSavedPack(id),
        retryLabel: copy.review.retryCta,
      });
    }
  }

  const screenTitle =
    step === 'scan'
      ? copy.steps.scan
      : step === 'review'
        ? copy.steps.review
        : step === 'claim'
          ? copy.steps.claim
          : copy.brand;

  return (
    <div className="min-h-[100dvh] flex flex-col text-[#0E1A1F]">
      {/* 3 ambient drifting blurred blobs behind content */}
      <div className="fr-blobs" aria-hidden="true">
        <div className="fr-blob fr-blob-1" />
        <div className="fr-blob fr-blob-2" />
        <div className="fr-blob fr-blob-3" />
      </div>

      <TopBar
        step={step}
        screenTitle={screenTitle}
        language={language}
        copy={copy}
        onLanguageChange={setLanguage}
        onBack={handleHeaderBack}
        onHome={handleGoHome}
      />

      {step === 'landing' && (
        <LandingScreen
          copy={copy}
          isLoadingSamples={isLoadingSamples}
          sampleError={sampleError}
          savedPacks={savedPacks}
          onStartScanning={handleStartScanning}
          onTrySamplePhotos={handleTrySamplePhotos}
          onOpenSavedPack={handleOpenSavedPack}
          onDeleteSavedPack={handleDeleteSavedPack}
        />
      )}

      {step === 'scan' && (
        <ScanScreen
          copy={copy}
          photos={photos}
          isAnalysing={isAnalysing}
          onAddPhotos={handleAddPhotos}
          onRemovePhoto={handleRemovePhoto}
          onUpdatePhotoRoom={handleUpdatePhotoRoom}
          onAnalyse={runAnalysis}
        />
      )}

      {step === 'review' && (
        <ReviewScreen
          copy={copy}
          photos={photos}
          analysis={analysis}
          analysisRunId={analysisRunId}
          isLoading={isAnalysing}
          isBuildingClaim={isAgentRunning}
          error={analysisError}
          onRetry={runAnalysis}
          onBackToScan={() => navigateTo('scan')}
          onUpdateItems={handleUpdateItems}
          onBuildClaimPack={handleOpenClaimStep}
        />
      )}

      {step === 'claim' && claimView === 'form' && (
        <ClaimFormScreen
          copy={copy}
          form={claimForm}
          isSubmitting={isAgentRunning}
          onChangeForm={setClaimForm}
          onSubmitForm={runClaimAgent}
          onNavigateStep={(target) => navigateTo(target)}
        />
      )}

      {step === 'claim' && claimView === 'agent' && analysis && (
        <ClaimResearchScreen
          copy={copy}
          form={claimForm}
          photos={photos}
          analysis={analysis}
          isRunning={isAgentRunning}
          progress={agentProgress}
          sources={researchSources}
          claimPack={claimPack}
          error={claimError}
          initialCheckedDocs={initialCheckedDocs}
          initialCheckedActions={initialCheckedActions}
          editHistory={itemEditHistory}
          initialEstimate={initialEstimate}
          isSaved={currentSavedPackId !== null}
          isSaving={isSavingPack}
          onSavePack={handleSaveClaimPack}
          onDraftChange={handleDraftChange}
          onUpdateItems={handleUpdateItems}
          onRetry={runClaimAgent}
          onEditDetails={() => {
            setClaimView('form');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onBackToHome={handleGoHome}
          onNavigateStep={(target) => navigateTo(target)}
        />
      )}

      <Toaster
        closeLabel={copy.review.sheet.closeLabel}
        defaultRetryLabel={copy.review.retryCta}
      />

      {isDebugMode && debugCacheSource && (
        <div
          aria-label={`Cache status: ${debugCacheSource}`}
          className="fr-print-hidden fixed bottom-1.5 right-2.5 z-50 pointer-events-none px-2 py-0.5 rounded-full bg-[#0E1A1F]/80 text-[#FFFFFF] text-[11px] font-medium tracking-wide"
        >
          {debugCacheSource}
        </div>
      )}
    </div>
  );
}
