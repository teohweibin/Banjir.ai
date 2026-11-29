export type AppStep = 'landing' | 'scan' | 'review' | 'claim';

export type Language = 'EN' | 'BM' | 'ZH';

export type RoomType =
  | 'Living room'
  | 'Kitchen'
  | 'Bedroom'
  | 'Bathroom'
  | 'Vehicle'
  | 'Shop'
  | 'Other';

export const ROOM_OPTIONS: RoomType[] = [
  'Living room',
  'Kitchen',
  'Bedroom',
  'Bathroom',
  'Vehicle',
  'Shop',
  'Other',
];

export const MAX_PHOTOS = 10;

export interface UploadedPhoto {
  id: string;
  base64: string;
  mimeType: 'image/jpeg';
  room: RoomType;
  fileName: string;
}

export type ItemCategory =
  | 'Furniture'
  | 'Electrical appliance'
  | 'Electronics'
  | 'Vehicle'
  | 'Structure'
  | 'Personal items'
  | 'Business stock'
  | 'Other';

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Furniture',
  'Electrical appliance',
  'Electronics',
  'Vehicle',
  'Structure',
  'Personal items',
  'Business stock',
  'Other',
];

export type DamageLevel = 'Total loss' | 'Repairable' | 'Minor';

export const DAMAGE_LEVELS: DamageLevel[] = ['Total loss', 'Repairable', 'Minor'];

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type HazardSeverity = 'Critical' | 'Warning';

export type BoundingBox = [number, number, number, number];

export function normalizeBoundingBox(raw: unknown): BoundingBox | null {
  if (!Array.isArray(raw) || raw.length !== 4) {
    return null;
  }

  const nums = raw.map((v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : NaN));
  if (nums.some((n) => Number.isNaN(n))) {
    return null;
  }

  const ymin = Math.max(0, Math.min(1000, nums[0]));
  const xmin = Math.max(0, Math.min(1000, nums[1]));
  const ymax = Math.max(0, Math.min(1000, nums[2]));
  const xmax = Math.max(0, Math.min(1000, nums[3]));

  if (ymax <= ymin || xmax <= xmin) {
    return null;
  }

  return [ymin, xmin, ymax, xmax];
}

export interface DamagedItem {
  id: string;
  name: string;
  category: ItemCategory;
  room: string;
  photoIndex: number | null;
  boundingBox: BoundingBox | null;
  damageLevel: DamageLevel;
  visualEvidence: string;
  estimatedMinRM: number;
  estimatedMaxRM: number;
  confidence: ConfidenceLevel;
  confirmed?: boolean;
  quantity?: number;
}

export interface WaterLineInfo {
  heightCm: number | null;
  basis: string;
}

export interface SafetyHazard {
  hazard: string;
  severity: HazardSeverity;
  action: string;
}

export interface AnalysisResult {
  items: DamagedItem[];
  waterLine: WaterLineInfo;
  safetyHazards: SafetyHazard[];
  summary: string;
}

export const MALAYSIAN_STATES = [
  'Johor',
  'Kedah',
  'Kelantan',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Perak',
  'Perlis',
  'Pulau Pinang',
  'Sabah',
  'Sarawak',
  'Selangor',
  'Terengganu',
  'Wilayah Persekutuan Kuala Lumpur',
  'Wilayah Persekutuan Labuan',
  'Wilayah Persekutuan Putrajaya',
] as const;

export type MalaysianState = (typeof MALAYSIAN_STATES)[number];

export const CLAIM_ROUTE_OPTIONS = [
  'Home/householder insurance',
  'Vehicle insurance',
  'Government flood aid',
  'Not sure — help me decide',
] as const;

export type ClaimRouteOption = (typeof CLAIM_ROUTE_OPTIONS)[number];

export const OUTPUT_LANGUAGES = ['English', 'Bahasa Melayu', '中文'] as const;
export type OutputLanguage = (typeof OUTPUT_LANGUAGES)[number];

export interface ClaimFormData {
  claimantName: string;
  address: string;
  state: MalaysianState;
  floodDate: string;
  phone: string;
  claimRoutes: ClaimRouteOption[];
  insurerName: string;
  outputLanguage: OutputLanguage;
}

export interface GroundingSource {
  title: string;
  url: string;
}

export interface ResearchResult {
  researchText: string;
  sources: GroundingSource[];
}

export interface ClaimRouteRecommendation {
  name: string;
  whoToContact: string;
  howToApply: string;
  deadlineText: string;
  deadlineDateISO: string | null;
  eligibilityNote: string;
}

export interface DocumentChecklistItem {
  document: string;
  why: string;
}

export type ActionUrgency = 'Today' | 'This week' | 'Later';

export interface ActionPlanItem {
  title: string;
  detail: string;
  urgency: ActionUrgency;
}

export interface CoverLetter {
  subject: string;
  body: string;
}

export interface ClaimPackResult {
  routes: ClaimRouteRecommendation[];
  documentsChecklist: DocumentChecklistItem[];
  actionPlan: ActionPlanItem[];
  coverLetter: CoverLetter;
}

export type ItemEditAction = 'edited' | 'added' | 'deleted';

export interface ItemEditHistoryEntry {
  id: string;
  timestamp: string;
  itemId: string;
  itemName: string;
  room: string;
  action: ItemEditAction;
  previousMinRM: number | null;
  previousMaxRM: number | null;
  newMinRM: number | null;
  newMaxRM: number | null;
  previousDamageLevel: DamageLevel | null;
  newDamageLevel: DamageLevel | null;
  claimTotalMinRM: number;
  claimTotalMaxRM: number;
}

export interface InitialClaimEstimate {
  minRM: number;
  maxRM: number;
  itemCount: number;
  recordedAt: string;
}

export interface SavedClaimPack {
  id: string;
  savedAt: string;
  form: ClaimFormData;
  photos: UploadedPhoto[];
  analysis: AnalysisResult;
  claimPack: ClaimPackResult;
  sources: GroundingSource[];
  researchFallbackNotice: boolean;
  checkedDocs: Record<number, boolean>;
  checkedActions?: Record<number, boolean>;
  editHistory?: ItemEditHistoryEntry[];
  initialEstimate?: InitialClaimEstimate;
}
