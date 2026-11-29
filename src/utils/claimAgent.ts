import {
  AnalysisResult,
  ClaimFormData,
  ClaimPackResult,
  GroundingSource,
  ResearchResult,
} from '../types/flood';

export async function researchFloodClaim(form: ClaimFormData): Promise<ResearchResult> {
  const response = await fetch('/api/research-claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      state: form.state,
      claimRoutes: form.claimRoutes,
      insurerName: form.insurerName,
      floodDate: form.floodDate,
    }),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Could not read live research response.');
  }

  if (!response.ok) {
    const errMsg =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Live research failed.';
    throw new Error(errMsg);
  }

  const obj = payload as { researchText?: unknown; sources?: unknown };
  if (typeof obj.researchText !== 'string' || !obj.researchText.trim()) {
    throw new Error('Live research returned empty notes.');
  }

  const sources: GroundingSource[] = Array.isArray(obj.sources)
    ? obj.sources.filter(
        (s): s is GroundingSource =>
          Boolean(
            s &&
              typeof s === 'object' &&
              typeof (s as { title?: unknown }).title === 'string' &&
              typeof (s as { url?: unknown }).url === 'string',
          ),
      )
    : [];

  return {
    researchText: obj.researchText.trim(),
    sources,
  };
}

export async function draftClaimPack(params: {
  form: ClaimFormData;
  analysis: AnalysisResult;
  researchText: string | null;
}): Promise<ClaimPackResult> {
  const response = await fetch('/api/draft-claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      researchText: params.researchText,
      form: params.form,
      inventory: {
        items: params.analysis.items,
        waterLine: params.analysis.waterLine,
        safetyHazards: params.analysis.safetyHazards,
        summary: params.analysis.summary,
      },
    }),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Could not read the claim pack response. Please try again.');
  }

  if (!response.ok) {
    const errMsg =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Unable to draft your claim pack right now. Please try again.';
    throw new Error(errMsg);
  }

  const obj = payload as Partial<ClaimPackResult>;
  if (
    !Array.isArray(obj.routes) ||
    !Array.isArray(obj.documentsChecklist) ||
    !Array.isArray(obj.actionPlan) ||
    !obj.coverLetter ||
    typeof obj.coverLetter.subject !== 'string' ||
    typeof obj.coverLetter.body !== 'string'
  ) {
    throw new Error('The generated claim pack had an unexpected format. Please try again.');
  }

  return obj as ClaimPackResult;
}
