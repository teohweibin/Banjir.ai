import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { Schema } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const SYSTEM_INSTRUCTION =
  'You are an experienced Malaysian flood loss adjuster. List ONLY items actually visible in the photos; never invent items. Use mid-range Malaysian market replacement prices in RM. Lower confidence when unsure.';

const CATEGORIES = [
  'Furniture',
  'Electrical appliance',
  'Electronics',
  'Vehicle',
  'Structure',
  'Personal items',
  'Business stock',
  'Other',
] as const;

const DAMAGE_LEVELS = ['Total loss', 'Repairable', 'Minor'] as const;
const CONFIDENCE_LEVELS = ['High', 'Medium', 'Low'] as const;
const HAZARD_SEVERITIES = ['Critical', 'Warning'] as const;
const ACTION_URGENCIES = ['Today', 'This week', 'Later'] as const;

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: 'Unique short identifier for this item, e.g. item-1',
          },
          name: {
            type: Type.STRING,
            description: 'Plain-language name of the damaged item visible in the photo',
          },
          category: {
            type: Type.STRING,
            enum: [...CATEGORIES],
          },
          room: {
            type: Type.STRING,
            description: 'The room or area where this item appears',
          },
          photoIndex: {
            type: Type.INTEGER,
            description: '0-based index of the photo showing this item',
          },
          boundingBox: {
            type: Type.ARRAY,
            items: {
              type: Type.INTEGER,
            },
            description:
              'Array of 4 integers [ymin, xmin, ymax, xmax] normalized 0 to 1000 locating the item in photo[photoIndex]',
          },
          damageLevel: {
            type: Type.STRING,
            enum: [...DAMAGE_LEVELS],
          },
          visualEvidence: {
            type: Type.STRING,
            description: 'One sentence on what in the photo shows the damage',
          },
          estimatedMinRM: {
            type: Type.NUMBER,
            description: 'Lower-bound mid-range Malaysian market replacement cost in RM',
          },
          estimatedMaxRM: {
            type: Type.NUMBER,
            description: 'Upper-bound mid-range Malaysian market replacement cost in RM',
          },
          confidence: {
            type: Type.STRING,
            enum: [...CONFIDENCE_LEVELS],
          },
        },
        required: [
          'id',
          'name',
          'category',
          'room',
          'photoIndex',
          'boundingBox',
          'damageLevel',
          'visualEvidence',
          'estimatedMinRM',
          'estimatedMaxRM',
          'confidence',
        ],
      },
    },
    waterLine: {
      type: Type.OBJECT,
      properties: {
        heightCm: {
          type: Type.NUMBER,
          nullable: true,
          description:
            'Estimated water line height in centimetres above floor level, or null if not visible',
        },
        basis: {
          type: Type.STRING,
          description: 'Brief explanation of the visible water mark or why it could not be estimated',
        },
      },
      required: ['heightCm', 'basis'],
    },
    safetyHazards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          hazard: {
            type: Type.STRING,
            description: 'Short description of the safety hazard visible in the photos',
          },
          severity: {
            type: Type.STRING,
            enum: [...HAZARD_SEVERITIES],
          },
          action: {
            type: Type.STRING,
            description: 'Specific immediate action the household should take to stay safe',
          },
        },
        required: ['hazard', 'severity', 'action'],
      },
    },
    summary: {
      type: Type.STRING,
      description: '2 plain-language sentences summarizing the visible flood damage',
    },
  },
  required: ['items', 'waterLine', 'safetyHazards', 'summary'],
};

const CLAIM_PACK_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    routes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Name of the aid scheme or insurance claim route',
          },
          whoToContact: {
            type: Type.STRING,
            description: 'Specific agency, district office, or insurer department to contact',
          },
          howToApply: {
            type: Type.STRING,
            description: 'Clear plain-language steps to submit the claim or application',
          },
          deadlineText: {
            type: Type.STRING,
            description: 'Plain-language summary of deadlines or notification timeframes',
          },
          deadlineDateISO: {
            type: Type.STRING,
            nullable: true,
            description: 'Exact YYYY-MM-DD deadline date if determinable, otherwise null',
          },
          eligibilityNote: {
            type: Type.STRING,
            description: 'Key eligibility conditions (e.g. special perils extension, household criteria)',
          },
        },
        required: [
          'name',
          'whoToContact',
          'howToApply',
          'deadlineText',
          'deadlineDateISO',
          'eligibilityNote',
        ],
      },
    },
    documentsChecklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          document: {
            type: Type.STRING,
            description: 'Document or evidence required',
          },
          why: {
            type: Type.STRING,
            description: 'Short plain-language reason why this document is needed',
          },
        },
        required: ['document', 'why'],
      },
    },
    actionPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Short action title',
          },
          detail: {
            type: Type.STRING,
            description: 'Plain-language instruction for the household',
          },
          urgency: {
            type: Type.STRING,
            enum: [...ACTION_URGENCIES],
          },
        },
        required: ['title', 'detail', 'urgency'],
      },
    },
    coverLetter: {
      type: Type.OBJECT,
      properties: {
        subject: {
          type: Type.STRING,
          description: 'Formal subject line for the claim letter in the requested output language',
        },
        body: {
          type: Type.STRING,
          description:
            'Complete formal claim cover letter in the requested output language referencing flood date, address, total estimated loss in RM, and attached inventory',
        },
      },
      required: ['subject', 'body'],
    },
  },
  required: ['routes', 'documentsChecklist', 'actionPlan', 'coverLetter'],
};

interface InputPhotoPayload {
  base64: string;
  mimeType: string;
  room: string;
}

interface ParsedAnalysisResponse {
  items: Array<{
    id: string;
    name: string;
    category: (typeof CATEGORIES)[number];
    room: string;
    photoIndex: number;
    boundingBox: [number, number, number, number] | null;
    damageLevel: (typeof DAMAGE_LEVELS)[number];
    visualEvidence: string;
    estimatedMinRM: number;
    estimatedMaxRM: number;
    confidence: (typeof CONFIDENCE_LEVELS)[number];
  }>;
  waterLine: {
    heightCm: number | null;
    basis: string;
  };
  safetyHazards: Array<{
    hazard: string;
    severity: (typeof HAZARD_SEVERITIES)[number];
    action: string;
  }>;
  summary: string;
}

interface ParsedClaimPackResponse {
  routes: Array<{
    name: string;
    whoToContact: string;
    howToApply: string;
    deadlineText: string;
    deadlineDateISO: string | null;
    eligibilityNote: string;
  }>;
  documentsChecklist: Array<{
    document: string;
    why: string;
  }>;
  actionPlan: Array<{
    title: string;
    detail: string;
    urgency: (typeof ACTION_URGENCIES)[number];
  }>;
  coverLetter: {
    subject: string;
    body: string;
  };
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Analysis service is not configured yet. Please check your API key settings.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseErrorPayload(error: unknown): { code?: number; status?: string; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const errObj = error && typeof error === 'object' ? (error as Record<string, unknown>) : null;
  const directCode =
    errObj && typeof errObj.status === 'number'
      ? errObj.status
      : errObj && typeof errObj.code === 'number'
        ? errObj.code
        : undefined;

  if (rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: { code?: number; status?: string; message?: string };
        code?: number;
        status?: string;
        message?: string;
      };
      const inner = parsed.error ?? parsed;
      return {
        code: typeof inner.code === 'number' ? inner.code : directCode,
        status: typeof inner.status === 'string' ? inner.status : undefined,
        message: typeof inner.message === 'string' && inner.message ? inner.message : rawMessage,
      };
    } catch {
      // Fall through to plain message
    }
  }

  return {
    code: directCode,
    status: errObj && typeof errObj.status === 'string' ? errObj.status : undefined,
    message: rawMessage,
  };
}

function isRetryableGeminiError(error: unknown): boolean {
  const info = parseErrorPayload(error);
  if (info.code && [429, 500, 502, 503, 504].includes(info.code)) {
    return true;
  }
  const combined = `${info.status ?? ''} ${info.message}`.toUpperCase();
  return (
    combined.includes('UNAVAILABLE') ||
    combined.includes('RESOURCE_EXHAUSTED') ||
    combined.includes('DEADLINE_EXCEEDED') ||
    combined.includes('HIGH DEMAND') ||
    combined.includes('OVERLOADED') ||
    combined.includes('ECONNRESET') ||
    combined.includes('ETIMEDOUT') ||
    combined.includes('FETCH FAILED')
  );
}

async function withGeminiRetry<T>(fn: () => Promise<T>, label: string): Promise<T> {
  const delaysMs = [900, 2000, 4000];
  let lastError: unknown;

  for (let attempt = 0; attempt <= delaysMs.length; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === delaysMs.length || !isRetryableGeminiError(error)) {
        throw error;
      }
      const jitter = Math.floor(Math.random() * 300);
      const waitMs = delaysMs[attempt] + jitter;
      console.warn(`[${label}] Transient Gemini error on attempt ${attempt + 1}, retrying in ${waitMs}ms...`);
      await sleep(waitMs);
    }
  }

  throw lastError;
}

function formatHttpGeminiError(
  error: unknown,
  fallbackMessage: string,
): { httpStatus: number; clientMessage: string } {
  const info = parseErrorPayload(error);
  const upper = `${info.status ?? ''} ${info.message}`.toUpperCase();

  if (
    info.code === 403 ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID')
  ) {
    return {
      httpStatus: info.code === 403 ? 403 : 400,
      clientMessage:
        'The Gemini API key is missing or invalid. Please check your key in Settings > Secrets.',
    };
  }

  if (info.code === 429 || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      httpStatus: 429,
      clientMessage:
        'The AI service quota is temporarily full. Please wait a moment and try again.',
    };
  }

  if (info.code === 503 || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return {
      httpStatus: 503,
      clientMessage:
        'The AI analysis service is temporarily busy due to high demand. Please try again in a few seconds.',
    };
  }

  if (info.code === 504 || upper.includes('DEADLINE_EXCEEDED') || upper.includes('TIMEOUT')) {
    return {
      httpStatus: 504,
      clientMessage:
        'Analysis took too long to finish. Try analysing fewer photos at a time and try again.',
    };
  }

  return {
    httpStatus: 500,
    clientMessage: info.message || fallbackMessage,
  };
}

function parseJsonResponse(rawText: string): unknown {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse JSON response.');
  }
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value.trim());
    if (Number.isFinite(n)) {
      return n;
    }
  }
  return null;
}

function validateAndNormalizeAnalysis(
  raw: unknown,
  photoCount: number,
): ParsedAnalysisResponse {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure: expected an object.');
  }
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj.items)) {
    throw new Error('Invalid JSON structure: missing items array.');
  }

  const normalizedItems = obj.items
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((item, idx) => {
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      if (!name) {
        return null;
      }

      const category = CATEGORIES.includes(item.category as (typeof CATEGORIES)[number])
        ? (item.category as (typeof CATEGORIES)[number])
        : 'Other';

      const damageLevel = DAMAGE_LEVELS.includes(
        item.damageLevel as (typeof DAMAGE_LEVELS)[number],
      )
        ? (item.damageLevel as (typeof DAMAGE_LEVELS)[number])
        : 'Repairable';

      const confidence = CONFIDENCE_LEVELS.includes(
        item.confidence as (typeof CONFIDENCE_LEVELS)[number],
      )
        ? (item.confidence as (typeof CONFIDENCE_LEVELS)[number])
        : 'Low';

      const parsedIndex = toFiniteNumber(item.photoIndex);
      const rawIndex = parsedIndex !== null ? Math.round(parsedIndex) : 0;
      const photoIndex = rawIndex >= 0 && rawIndex < photoCount ? rawIndex : 0;

      const parsedMin = toFiniteNumber(item.estimatedMinRM);
      const parsedMax = toFiniteNumber(item.estimatedMaxRM);
      const minVal = parsedMin !== null ? Math.max(0, Math.round(parsedMin)) : 0;
      const maxVal = parsedMax !== null ? Math.max(minVal, Math.round(parsedMax)) : minVal;

      let boundingBox: [number, number, number, number] | null = null;
      if (Array.isArray(item.boundingBox) && item.boundingBox.length === 4) {
        const coords = item.boundingBox.map((v) => {
          const n = toFiniteNumber(v);
          return n !== null ? Math.round(n) : NaN;
        });
        if (!coords.some((n) => Number.isNaN(n))) {
          const ymin = Math.max(0, Math.min(1000, coords[0]));
          const xmin = Math.max(0, Math.min(1000, coords[1]));
          const ymax = Math.max(0, Math.min(1000, coords[2]));
          const xmax = Math.max(0, Math.min(1000, coords[3]));
          if (ymax > ymin && xmax > xmin) {
            boundingBox = [ymin, xmin, ymax, xmax];
          }
        }
      }

      return {
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id.trim()
            : `item-${idx + 1}`,
        name,
        category,
        room: typeof item.room === 'string' && item.room.trim() ? item.room.trim() : 'Other',
        photoIndex,
        boundingBox,
        damageLevel,
        visualEvidence:
          typeof item.visualEvidence === 'string' ? item.visualEvidence.trim() : '',
        estimatedMinRM: minVal,
        estimatedMaxRM: maxVal,
        confidence,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const wl =
    obj.waterLine && typeof obj.waterLine === 'object'
      ? (obj.waterLine as Record<string, unknown>)
      : {};
  const parsedHeight = toFiniteNumber(wl.heightCm);
  const heightCm =
    wl.heightCm === null || wl.heightCm === undefined
      ? null
      : parsedHeight !== null
        ? Math.max(0, Math.round(parsedHeight))
        : null;
  const basis = typeof wl.basis === 'string' ? wl.basis.trim() : '';

  const rawHazards = Array.isArray(obj.safetyHazards) ? obj.safetyHazards : [];
  const normalizedHazards = rawHazards
    .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
    .map((h) => ({
      hazard: typeof h.hazard === 'string' ? h.hazard.trim() : 'Safety hazard detected',
      severity: HAZARD_SEVERITIES.includes(
        h.severity as (typeof HAZARD_SEVERITIES)[number],
      )
        ? (h.severity as (typeof HAZARD_SEVERITIES)[number])
        : 'Warning',
      action:
        typeof h.action === 'string' && h.action.trim()
          ? h.action.trim()
          : 'Keep clear of the affected area until checked by a qualified technician.',
    }))
    .filter((h) => h.hazard.length > 0);

  const rawSummary = typeof obj.summary === 'string' ? obj.summary.trim() : '';
  const fallbackSummary =
    normalizedItems.length > 0
      ? `Identified ${normalizedItems.length} flood-affected ${normalizedItems.length === 1 ? 'item' : 'items'} across ${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}. Review each item and confirm details before generating your claim pack.`
      : 'No clearly damaged items could be identified from these photos. You can add items manually or upload clearer wide-angle photos.';

  return {
    items: normalizedItems,
    waterLine: {
      heightCm,
      basis:
        basis ||
        (heightCm !== null
          ? `Estimated from visible flood water mark (~${heightCm} cm).`
          : 'Water line height could not be clearly determined from these photos.'),
    },
    safetyHazards: normalizedHazards,
    summary: rawSummary || fallbackSummary,
  };
}

function validateAndNormalizeClaimPack(raw: unknown): ParsedClaimPackResponse {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid claim pack JSON: expected an object.');
  }
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj.routes)) {
    throw new Error('Invalid claim pack JSON: missing routes array.');
  }
  if (!Array.isArray(obj.documentsChecklist)) {
    throw new Error('Invalid claim pack JSON: missing documentsChecklist array.');
  }
  if (!Array.isArray(obj.actionPlan)) {
    throw new Error('Invalid claim pack JSON: missing actionPlan array.');
  }
  if (!obj.coverLetter || typeof obj.coverLetter !== 'object') {
    throw new Error('Invalid claim pack JSON: missing coverLetter object.');
  }

  const cl = obj.coverLetter as Record<string, unknown>;
  const subject = typeof cl.subject === 'string' ? cl.subject.trim() : '';
  const body = typeof cl.body === 'string' ? cl.body.trim() : '';
  if (!subject || !body) {
    throw new Error('Invalid claim pack JSON: coverLetter subject or body is empty.');
  }

  const routes = obj.routes
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
    .map((r) => {
      const iso =
        typeof r.deadlineDateISO === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.deadlineDateISO.trim())
          ? r.deadlineDateISO.trim()
          : null;
      return {
        name: typeof r.name === 'string' ? r.name.trim() : 'Flood Claim Route',
        whoToContact: typeof r.whoToContact === 'string' ? r.whoToContact.trim() : '',
        howToApply: typeof r.howToApply === 'string' ? r.howToApply.trim() : '',
        deadlineText: typeof r.deadlineText === 'string' ? r.deadlineText.trim() : '',
        deadlineDateISO: iso,
        eligibilityNote: typeof r.eligibilityNote === 'string' ? r.eligibilityNote.trim() : '',
      };
    })
    .filter((r) => r.name.length > 0);

  const documentsChecklist = obj.documentsChecklist
    .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
    .map((d) => ({
      document: typeof d.document === 'string' ? d.document.trim() : '',
      why: typeof d.why === 'string' ? d.why.trim() : '',
    }))
    .filter((d) => d.document.length > 0);

  const actionPlan = obj.actionPlan
    .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
    .map((a) => ({
      title: typeof a.title === 'string' ? a.title.trim() : '',
      detail: typeof a.detail === 'string' ? a.detail.trim() : '',
      urgency: ACTION_URGENCIES.includes(a.urgency as (typeof ACTION_URGENCIES)[number])
        ? (a.urgency as (typeof ACTION_URGENCIES)[number])
        : 'This week',
    }))
    .filter((a) => a.title.length > 0);

  return {
    routes,
    documentsChecklist,
    actionPlan,
    coverLetter: { subject, body },
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '40mb' }));

  app.post('/api/analyse', async (req: Request, res: Response) => {
    try {
      const ai = getGenAIClient();

      const body = req.body as { photos?: unknown; language?: unknown };
      if (!Array.isArray(body?.photos) || body.photos.length === 0) {
        res.status(400).json({ error: 'Please add at least one photo to analyse.' });
        return;
      }
      if (body.photos.length > 10) {
        res.status(400).json({ error: 'You can analyse up to 10 photos at a time.' });
        return;
      }

      const photos: InputPhotoPayload[] = [];
      for (let i = 0; i < body.photos.length; i += 1) {
        const p = body.photos[i] as Record<string, unknown>;
        const rawBase64 = typeof p?.base64 === 'string' ? p.base64.trim() : '';
        const cleanedBase64 = rawBase64.startsWith('data:')
          ? rawBase64.slice(rawBase64.indexOf(',') + 1)
          : rawBase64;
        if (
          !p ||
          !cleanedBase64 ||
          typeof p.mimeType !== 'string' ||
          !p.mimeType.startsWith('image/')
        ) {
          res.status(400).json({ error: `Photo ${i + 1} is invalid or missing.` });
          return;
        }
        photos.push({
          base64: cleanedBase64,
          mimeType: p.mimeType,
          room: typeof p.room === 'string' && p.room.trim() ? p.room.trim() : 'Other',
        });
      }

      const photoDescriptions = photos
        .map((p, idx) => `Photo index ${idx}: Room = "${p.room}"`)
        .join('\n');

      const languageHint =
        body.language === 'BM'
          ? 'Write item names, visualEvidence, waterLine.basis, safetyHazards hazard/action, and summary in plain Bahasa Melayu, while keeping enum fields (category, damageLevel, confidence, severity) strictly in their exact English schema values.'
          : body.language === 'ZH'
            ? 'Write item names, visualEvidence, waterLine.basis, safetyHazards hazard/action, and summary in plain Simplified Chinese, while keeping enum fields (category, damageLevel, confidence, severity) strictly in their exact English schema values.'
            : 'Write all text in calm, plain English.';

      const parts = [
        {
          text: [
            'Inspect all attached flood-damage photos carefully.',
            'Each photo is listed below with its 0-based photoIndex and room label:',
            photoDescriptions,
            '',
            'Return structured JSON matching the schema.',
            '- List ONLY damaged or flood-affected items actually visible in these photos.',
            '- Set photoIndex to the 0-based index of the photo where the item is most clearly visible.',
            '- Set boundingBox to [ymin, xmin, ymax, xmax] as integers from 0 to 1000 tightly enclosing the item in photo[photoIndex].',
            '- Use mid-range Malaysian market replacement prices in RM (estimatedMinRM <= estimatedMaxRM).',
            '- Check carefully for safety hazards (e.g. submerged electrical sockets/power strips, mould growth, structural cracks, tilted/submerged gas cylinders, exposed wiring).',
            '- Estimate the waterLine height in cm if a wall water mark or tide line is visible; otherwise set heightCm to null.',
            `- ${languageHint}`,
          ].join('\n'),
        },
        ...photos.map((photo) => ({
          inlineData: {
            mimeType: photo.mimeType,
            data: photo.base64,
          },
        })),
      ];

      const response = await withGeminiRetry(
        () =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: { parts },
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              responseMimeType: 'application/json',
              responseSchema: RESPONSE_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          }),
        '/api/analyse',
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'We received an empty response while analysing your photos. Please try again.',
        });
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = parseJsonResponse(rawText);
      } catch {
        res.status(502).json({
          error: 'We could not read the analysis result properly. Please try again.',
        });
        return;
      }

      const validated = validateAndNormalizeAnalysis(parsedJson, photos.length);
      res.json(validated);
    } catch (error) {
      console.error('Error in /api/analyse:', error);
      const { httpStatus, clientMessage } = formatHttpGeminiError(
        error,
        'Something went wrong while analysing your photos.',
      );
      res.status(httpStatus).json({ error: clientMessage });
    }
  });

  // CALL 1: Google Search grounding (no JSON schema)
  app.post('/api/research-claim', async (req: Request, res: Response) => {
    try {
      const ai = getGenAIClient();
      const body = req.body as {
        state?: unknown;
        claimRoutes?: unknown;
        insurerName?: unknown;
        floodDate?: unknown;
      };

      const state = typeof body?.state === 'string' ? body.state.trim() : '';
      const claimRoutes = Array.isArray(body?.claimRoutes)
        ? body.claimRoutes.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
        : [];
      const insurerName =
        typeof body?.insurerName === 'string' ? body.insurerName.trim() : '';
      const floodDate = typeof body?.floodDate === 'string' ? body.floodDate.trim() : '';

      if (!state || claimRoutes.length === 0) {
        res.status(400).json({ error: 'State and at least one claim route are required.' });
        return;
      }

      const prompt = [
        `Find CURRENT official Malaysian information for a flood-affected household in ${state}, Malaysia.`,
        `Flood incident date: ${floodDate || 'recent'}.`,
        `Selected claim routes: ${claimRoutes.join(', ')}.`,
        insurerName ? `Insurer mentioned by user: ${insurerName}.` : '',
        '',
        'Research and summarize clearly:',
        '1. Government flood assistance schemes (federal such as NADMA / Bantuan Wang Ihsan / JKM, and state-level flood aid in ' +
          state +
          '): who runs them, how and where to register (e.g. Pusat Pemindahan Sementara / Pejabat Daerah / portal), eligibility criteria, and filing deadlines.',
        '2. The Malaysian insurance claim process for flood (home/householder and/or motor/vehicle insurance): typical notification timeframe, standard required documents (such as police report, photos, policy copy, repair quotes/inventory), and specifically note that flood cover usually requires a "special perils" / natural disaster extension.',
        '',
        'Do NOT include or write raw URLs in your text response. Focus on accurate, current Malaysian rules and agencies.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await withGeminiRetry(
        () =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
          }),
        '/api/research-claim',
      );

      const researchText = (response.text ?? '').trim();
      if (!researchText) {
        res.status(502).json({ error: 'Live search returned empty research notes.' });
        return;
      }

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources: Array<{ title: string; url: string }> = [];
      const seenUrls = new Set<string>();

      for (const chunk of chunks) {
        const uri = chunk?.web?.uri;
        if (typeof uri === 'string' && uri.trim() && !seenUrls.has(uri)) {
          seenUrls.add(uri);
          let fallbackTitle = 'Official source';
          try {
            fallbackTitle = new URL(uri).hostname;
          } catch {
            // ignore URL parse error
          }
          sources.push({
            title:
              typeof chunk.web?.title === 'string' && chunk.web.title.trim()
                ? chunk.web.title.trim()
                : fallbackTitle,
            url: uri,
          });
        }
      }

      res.json({ researchText, sources });
    } catch (error) {
      console.error('Error in /api/research-claim:', error);
      const { httpStatus, clientMessage } = formatHttpGeminiError(
        error,
        'Failed to fetch live claim research.',
      );
      res.status(httpStatus).json({ error: clientMessage });
    }
  });

  // CALL 2: Structured JSON claim pack synthesis (no tools)
  app.post('/api/draft-claim', async (req: Request, res: Response) => {
    try {
      const ai = getGenAIClient();
      const body = req.body as {
        researchText?: unknown;
        form?: Record<string, unknown>;
        inventory?: {
          items?: unknown;
          waterLine?: unknown;
          safetyHazards?: unknown;
          summary?: unknown;
        };
      };

      const form = body?.form;
      const inventory = body?.inventory;
      if (!form || !inventory || !Array.isArray(inventory.items)) {
        res.status(400).json({ error: 'Claim form details and inventory are required.' });
        return;
      }

      const researchText =
        typeof body.researchText === 'string' && body.researchText.trim()
          ? body.researchText.trim()
          : null;

      const items = inventory.items as Array<{
        name?: string;
        category?: string;
        room?: string;
        damageLevel?: string;
        estimatedMinRM?: number;
        estimatedMaxRM?: number;
      }>;

      const totalMinRM = items.reduce(
        (sum, it) => sum + (typeof it.estimatedMinRM === 'number' ? it.estimatedMinRM : 0),
        0,
      );
      const totalMaxRM = items.reduce(
        (sum, it) => sum + (typeof it.estimatedMaxRM === 'number' ? it.estimatedMaxRM : 0),
        0,
      );

      const outputLanguage =
        typeof form.outputLanguage === 'string' ? form.outputLanguage : 'English';

      const inventoryLines = items
        .map(
          (it, idx) =>
            `${idx + 1}. ${it.name || 'Item'} (${it.category || 'Other'}, ${it.room || 'Other'}) — ${it.damageLevel || 'Repairable'}, RM ${it.estimatedMinRM ?? 0}–RM ${it.estimatedMaxRM ?? 0}`,
        )
        .join('\n');

      const prompt = [
        'Prepare a practical, accurate Malaysian flood claim pack in structured JSON matching the schema.',
        '',
        '### Claimant Details',
        `Name: ${String(form.claimantName || '')}`,
        `Address: ${String(form.address || '')}`,
        `State: ${String(form.state || '')}`,
        `Flood Date: ${String(form.floodDate || '')}`,
        `Phone: ${String(form.phone || '')}`,
        `Chosen Claim Routes: ${Array.isArray(form.claimRoutes) ? form.claimRoutes.join(', ') : ''}`,
        `Insurer Name: ${String(form.insurerName || 'Not specified')}`,
        `Requested Output Language: ${outputLanguage}`,
        '',
        '### Damaged Inventory Summary',
        `Item Count: ${items.length}`,
        `Total Estimated Loss: RM ${totalMinRM.toLocaleString('en-MY')} – RM ${totalMaxRM.toLocaleString('en-MY')}`,
        `Damage Summary: ${String(inventory.summary || '')}`,
        'Items:',
        inventoryLines || '(No items listed)',
        '',
        researchText
          ? `### Live Research Findings\n${researchText}`
          : '### Live Research Findings\nLive search was unavailable. Use accurate standard Malaysian flood claim & Bantuan Wang Ihsan / insurance procedures and advise verifying exact local deadlines with the insurer or Pejabat Daerah.',
        '',
        '### Instructions',
        `- Write all user-facing fields (routes, documentsChecklist, actionPlan, and coverLetter) in ${outputLanguage}. Keep actionPlan urgency enum strictly as Today, This week, or Later.`,
        '- Cover ONLY routes relevant to the user’s chosen claim routes (if "Not sure — help me decide" is selected, recommend the most suitable routes based on their items and Malaysian context).',
        '- For insurance routes, remind clearly about checking the "special perils" / natural disaster extension.',
        '- For coverLetter: write a formal, respectful claim notification & submission cover letter in ' +
          outputLanguage +
          ' addressed appropriately (referencing insurer if provided, or relevant aid office/insurer), explicitly citing the claimant name, phone, flood date, address, total estimated loss range (RM), and referencing the attached itemised inventory.',
        '- For deadlineDateISO: provide YYYY-MM-DD only if a specific calendar deadline can be calculated from the flood date and a concrete day limit; otherwise return null.',
      ].join('\n');

      const response = await withGeminiRetry(
        () =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
              systemInstruction:
                'You are an experienced Malaysian flood claims specialist helping flood-affected households prepare clear, accurate insurance and aid claims. Be calm, factual, and never invent fake URLs or statistics.',
              responseMimeType: 'application/json',
              responseSchema: CLAIM_PACK_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            },
          }),
        '/api/draft-claim',
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'We received an empty claim pack response. Please try again.',
        });
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = parseJsonResponse(rawText);
      } catch {
        res.status(502).json({
          error: 'Could not read the generated claim pack JSON. Please try again.',
        });
        return;
      }

      const validated = validateAndNormalizeClaimPack(parsedJson);
      res.json(validated);
    } catch (error) {
      console.error('Error in /api/draft-claim:', error);
      const { httpStatus, clientMessage } = formatHttpGeminiError(
        error,
        'Something went wrong while drafting your claim pack.',
      );
      res.status(httpStatus).json({ error: clientMessage });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Banjir.ai server running on http://0.0.0.0:${PORT}`);
  });
}

createApp();
