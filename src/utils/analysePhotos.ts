import {
  AnalysisResult,
  ConfidenceLevel,
  DamageLevel,
  DamagedItem,
  HazardSeverity,
  ITEM_CATEGORIES,
  ItemCategory,
  Language,
  UploadedPhoto,
  normalizeBoundingBox,
} from '../types/flood';
import {
  CacheHitSource,
  buildScanCacheKey,
  isNoCacheEnabled,
  readLocalCache,
  writeLocalCache,
} from './responseCache';

const VALID_DAMAGE_LEVELS: DamageLevel[] = ['Total loss', 'Repairable', 'Minor'];
const VALID_CONFIDENCE: ConfidenceLevel[] = ['High', 'Medium', 'Low'];
const VALID_HAZARD_SEVERITY: HazardSeverity[] = ['Critical', 'Warning'];
const MIN_CACHE_LOADING_MS = 2500;

export function isValidAnalysisResult(data: unknown): data is AnalysisResult {
  if (!data || typeof data !== 'object') {
    return false;
  }
  const obj = data as Record<string, unknown>;
  if (!Array.isArray(obj.items)) return false;
  if (!obj.waterLine || typeof obj.waterLine !== 'object') return false;
  if (!Array.isArray(obj.safetyHazards)) return false;
  if (typeof obj.summary !== 'string' || !obj.summary.trim()) return false;

  for (const item of obj.items) {
    if (!item || typeof item !== 'object') return false;
    const i = item as Record<string, unknown>;
    if (typeof i.id !== 'string' || typeof i.name !== 'string') return false;
    if (!ITEM_CATEGORIES.includes(i.category as ItemCategory)) return false;
    if (!VALID_DAMAGE_LEVELS.includes(i.damageLevel as DamageLevel)) return false;
    if (!VALID_CONFIDENCE.includes(i.confidence as ConfidenceLevel)) return false;
    if (typeof i.estimatedMinRM !== 'number' || typeof i.estimatedMaxRM !== 'number') {
      return false;
    }
  }

  for (const hazard of obj.safetyHazards) {
    if (!hazard || typeof hazard !== 'object') return false;
    const h = hazard as Record<string, unknown>;
    if (typeof h.hazard !== 'string' || typeof h.action !== 'string') return false;
    if (!VALID_HAZARD_SEVERITY.includes(h.severity as HazardSeverity)) return false;
  }

  return true;
}

function normalizeResult(payload: AnalysisResult): AnalysisResult {
  const normalizedItems: DamagedItem[] = payload.items.map((item, idx) => ({
    ...item,
    id: item.id || `item-${idx + 1}`,
    boundingBox: normalizeBoundingBox(item.boundingBox),
    estimatedMinRM: Math.max(0, Math.round(item.estimatedMinRM)),
    estimatedMaxRM: Math.max(
      Math.max(0, Math.round(item.estimatedMinRM)),
      Math.round(item.estimatedMaxRM),
    ),
  }));

  return {
    ...payload,
    items: normalizedItems,
  };
}

export interface AnalyseFloodPhotosOutcome {
  result: AnalysisResult;
  cacheSource: CacheHitSource;
}

export async function analyseFloodPhotos(
  photos: UploadedPhoto[],
  language: Language,
): Promise<AnalyseFloodPhotosOutcome> {
  const startedAt = Date.now();
  const cacheKey = await buildScanCacheKey(photos, language);

  if (!isNoCacheEnabled()) {
    const cached = readLocalCache<AnalysisResult>(cacheKey, isValidAnalysisResult);
    if (cached) {
      const elapsed = Date.now() - startedAt;
      const remainingMs = MIN_CACHE_LOADING_MS - elapsed;
      if (remainingMs > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, remainingMs));
      }
      return {
        result: normalizeResult(cached),
        cacheSource: 'cached',
      };
    }
  }

  const response = await fetch('/api/analyse', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      language,
      photos: photos.map((p) => ({
        base64: p.base64,
        mimeType: p.mimeType,
        room: p.room,
      })),
    }),
  });

  let payload: unknown = null;
  let rawText = '';
  try {
    rawText = await response.text();
    payload = rawText ? JSON.parse(rawText) : null;
  } catch {
    if (!response.ok) {
      if (response.status === 413) {
        throw new Error('The photos are too large to send together. Try fewer photos at once.');
      }
      if (response.status === 502 || response.status === 503 || response.status === 504) {
        throw new Error(
          'The analysis service took too long or is temporarily busy. Please try again.',
        );
      }
      throw new Error(`Unable to analyse photos right now (error ${response.status}). Please try again.`);
    }
    throw new Error('We could not read the server response. Please try again.');
  }

  if (!response.ok) {
    const errMsg =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Unable to analyse photos right now. Please try again.';
    throw new Error(errMsg);
  }

  if (!isValidAnalysisResult(payload)) {
    throw new Error('The analysis response had an unexpected format. Please try again.');
  }

  const normalized = normalizeResult(payload);
  writeLocalCache(cacheKey, normalized);

  return {
    result: normalized,
    cacheSource: 'live',
  };
}
