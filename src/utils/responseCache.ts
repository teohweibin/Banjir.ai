import {
  AnalysisResult,
  ClaimFormData,
  ClaimPackResult,
  GroundingSource,
  Language,
  UploadedPhoto,
} from '../types/flood';

export type CacheHitSource = 'cached' | 'live';

export interface CachedClaimResponse {
  claimPack: ClaimPackResult;
  sources: GroundingSource[];
  researchFallbackNotice: boolean;
}

export function isNoCacheEnabled(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('nocache') === '1';
  } catch {
    return false;
  }
}

export function isDebugFlagEnabled(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('debug') === '1';
  } catch {
    return false;
  }
}

function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function sha256Hex(input: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle?.digest) {
      const encoded = new TextEncoder().encode(input);
      const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
      const bytes = new Uint8Array(buffer);
      let hex = '';
      for (let i = 0; i < bytes.length; i += 1) {
        hex += bytes[i].toString(16).padStart(2, '0');
      }
      return hex;
    }
  } catch {
    // Fall through to deterministic hash
  }
  return fallbackHash(input);
}

export async function buildScanCacheKey(
  photos: UploadedPhoto[],
  language: Language,
): Promise<string> {
  const payload = JSON.stringify({
    language,
    photos: photos.map((p) => ({
      room: p.room,
      base64: p.base64,
    })),
  });
  const digest = await sha256Hex(payload);
  return `scan:${digest}`;
}

export async function buildClaimCacheKey(
  form: ClaimFormData,
  analysis: AnalysisResult,
): Promise<string> {
  const inventoryHash = await sha256Hex(
    JSON.stringify({
      items: analysis.items,
      waterLine: analysis.waterLine,
      safetyHazards: analysis.safetyHazards,
      summary: analysis.summary,
    }),
  );

  const payload = JSON.stringify({
    state: form.state,
    claimRoutes: [...form.claimRoutes].sort(),
    language: form.outputLanguage,
    inventoryHash,
  });
  const digest = await sha256Hex(payload);
  return `claim:${digest}`;
}

export function readLocalCache<T>(
  key: string,
  validator?: (val: unknown) => val is T,
): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}

export function writeLocalCache(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked — skip caching silently
  }
}
