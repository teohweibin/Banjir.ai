import { ChangeEvent, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Images,
  Lightbulb,
  Loader2,
  MapPin,
  Trash2,
  X,
} from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import { MAX_PHOTOS, ROOM_OPTIONS, RoomType, UploadedPhoto } from '../types/flood';
import { compressImageToJpeg, isImageFile } from '../utils/imageCompression';
import { StepProgress } from './StepProgress';

interface ScanScreenProps {
  copy: CopyBundle;
  photos: UploadedPhoto[];
  isAnalysing: boolean;
  onAddPhotos: (newPhotos: UploadedPhoto[]) => void;
  onRemovePhoto: (id: string) => void;
  onUpdatePhotoRoom: (id: string, room: RoomType) => void;
  onAnalyse: () => void;
}

export function ScanScreen({
  copy,
  photos,
  isAnalysing,
  onAddPhotos,
  onRemovePhoto,
  onUpdatePhotoRoom,
  onAnalyse,
}: ScanScreenProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [isCompressing, setIsCompressing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const remainingSlots = MAX_PHOTOS - photos.length;
  const isAtLimit = remainingSlots <= 0;

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) {
      return;
    }

    const selectedFiles = Array.from(fileList);
    event.target.value = '';

    setErrorMessage(null);

    if (photos.length >= MAX_PHOTOS) {
      setErrorMessage(copy.scan.errors.atLimit(MAX_PHOTOS));
      return;
    }

    const validImageFiles = selectedFiles.filter(isImageFile);
    const nonImageCount = selectedFiles.length - validImageFiles.length;

    if (validImageFiles.length === 0) {
      setErrorMessage(copy.scan.errors.nonImage(nonImageCount));
      return;
    }

    const slotsAvailable = MAX_PHOTOS - photos.length;
    const filesToProcess = validImageFiles.slice(0, slotsAvailable);
    const excessImageCount = validImageFiles.length - filesToProcess.length;

    setIsCompressing(true);

    const prepared: UploadedPhoto[] = [];
    let failedCount = 0;

    for (const file of filesToProcess) {
      try {
        const compressed = await compressImageToJpeg(file);
        prepared.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          base64: compressed.base64,
          mimeType: compressed.mimeType,
          room: 'Living room',
          fileName: file.name,
        });
      } catch {
        failedCount += 1;
      }
    }

    setIsCompressing(false);

    if (prepared.length > 0) {
      onAddPhotos(prepared);
    }

    const notices: string[] = [];
    if (nonImageCount > 0) {
      notices.push(copy.scan.errors.nonImage(nonImageCount));
    }
    if (excessImageCount > 0) {
      notices.push(
        copy.scan.errors.tooManyAdded(prepared.length, excessImageCount, MAX_PHOTOS),
      );
    }
    if (failedCount > 0) {
      notices.push(copy.scan.errors.unreadable);
    }

    if (notices.length > 0) {
      setErrorMessage(notices.join(' '));
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 fr-container pt-2 pb-32 lg:pb-12 space-y-4">
        <StepProgress currentStep="scan" copy={copy} />

        {/* Desktop 2-col: Left = upload tile (sticky), Right = tips + thumbnail grid */}
        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 lg:items-start">
          <div className="space-y-4 lg:col-span-4 lg:sticky lg:top-4">
            <section
              aria-labelledby="scan-heading"
              className="glass fr-fade-up p-5 space-y-3"
            >
              <div>
                <h2
                  id="scan-heading"
                  className="text-[clamp(18px,2.2vw,21px)] font-medium leading-[1.35] text-[#0E1A1F] [text-wrap:balance]"
                >
                  {copy.scan.openingLine}
                </h2>
                <p className="mt-1.5 text-[15px] text-[#3A4C54] leading-[1.5]">
                  {copy.scan.helperLine}
                </p>
              </div>

              {/* Photo tips shown inside this card on mobile/tablet; shown in right column on desktop */}
              <div className="lg:hidden rounded-[18px] bg-white/55 px-4 py-3 flex items-start gap-2.5">
                <Lightbulb
                  className="w-5 h-5 text-[#1F7A8C] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#0E1A1F]">
                    {copy.scan.tipsLabel}
                  </p>
                  <p className="text-[15px] text-[#3A4C54] leading-snug">
                    {copy.scan.tipsText}
                  </p>
                </div>
              </div>
            </section>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-[24px] bg-[#C23B3B] text-[#FFFFFF] p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="w-5 h-5 shrink-0 mt-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <p className="text-[15px] font-medium leading-[1.45]">{errorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="fr-pressable min-h-[40px] px-3 rounded-full bg-white/20 text-[#FFFFFF] text-[14px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.scan.dismissNotice}</span>
                </button>
              </div>
            )}

            <section
              aria-labelledby="upload-tile-title"
              style={{ animationDelay: '60ms' }}
              className="glass fr-fade-up p-5 space-y-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="upload-tile-title" className="text-[clamp(18px,2.2vw,20px)] font-medium text-[#0E1A1F]">
                  {copy.scan.uploadTitle}
                </h2>
                <span className="text-[15px] text-[#3A4C54] fr-tabular">
                  {copy.scan.uploadCount(photos.length, MAX_PHOTOS)}
                </span>
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelection}
                className="sr-only"
                aria-label={copy.scan.takePhoto}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelection}
                className="sr-only"
                aria-label={copy.scan.chooseGallery}
              />

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={isAtLimit || isCompressing}
                  onClick={() => cameraInputRef.current?.click()}
                  className={`fr-pressable w-full h-[56px] px-5 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2.5 whitespace-nowrap ${
                    isAtLimit || isCompressing
                      ? 'bg-[#0E1A1F]/25 text-[#3A4C54] cursor-not-allowed'
                      : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
                  }`}
                >
                  <Camera className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.scan.takePhoto}</span>
                </button>

                <button
                  type="button"
                  disabled={isAtLimit || isCompressing}
                  onClick={() => galleryInputRef.current?.click()}
                  className={`fr-pressable w-full h-[56px] px-5 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2.5 whitespace-nowrap ${
                    isAtLimit || isCompressing
                      ? 'bg-white/40 text-[#3A4C54] cursor-not-allowed'
                      : 'bg-white/70 border border-white/80 text-[#0E1A1F] cursor-pointer'
                  }`}
                >
                  <Images className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.scan.chooseGallery}</span>
                </button>
              </div>

              {isCompressing && (
                <div className="inline-flex items-center gap-2 text-[15px] font-medium text-[#0E1A1F]">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.scan.compressing}</span>
                </div>
              )}

              {isAtLimit && !isCompressing && (
                <p className="text-[15px] text-[#3A4C54]">{copy.scan.limitReachedNote}</p>
              )}

              {/* Desktop inline primary action button */}
              <div className="hidden lg:block pt-2 border-t border-[#0E1A1F]/10">
                <button
                  type="button"
                  disabled={photos.length === 0 || isCompressing || isAnalysing}
                  onClick={onAnalyse}
                  className={`fr-pressable w-full h-[56px] px-6 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                    photos.length === 0 || isCompressing || isAnalysing
                      ? 'bg-[#0E1A1F]/20 text-[#3A4C54] cursor-not-allowed'
                      : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
                  }`}
                >
                  <span>{copy.scan.analyseCta(photos.length)}</span>
                  <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>

          {/* Right column on desktop: tips + thumbnail grid (1-col mobile, 3-col tablet, 4-col desktop) */}
          <div className="space-y-4 lg:col-span-8 min-w-0">
            <div className="hidden lg:flex glass fr-fade-up p-4 items-start gap-3">
              <span className="w-10 h-10 rounded-[14px] bg-white/75 flex items-center justify-center shrink-0 text-[#1F7A8C]">
                <Lightbulb className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-[#0E1A1F]">
                  {copy.scan.tipsLabel}
                </p>
                <p className="text-[15px] text-[#3A4C54] leading-snug">
                  {copy.scan.tipsText}
                </p>
              </div>
            </div>

            {isCompressing && photos.length === 0 && (
              <section
                aria-label="Preparing photos"
                className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3"
              >
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="glass p-3 space-y-2.5">
                    <div className="fr-skeleton aspect-[4/3] w-full rounded-[16px]" />
                    <div className="fr-skeleton h-4 w-24 rounded-full" />
                    <div className="fr-skeleton h-8 w-full rounded-full" />
                  </div>
                ))}
              </section>
            )}

            {photos.length > 0 && (
              <section
                aria-label="Uploaded photos"
                className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3"
              >
                {photos.map((photo, index) => (
                  <article
                    key={photo.id}
                    style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}
                    className="glass fr-fade-up p-3 sm:p-2.5 space-y-2.5 min-w-0"
                  >
                    <div className="aspect-[4/3] w-full rounded-[16px] overflow-hidden bg-white/50">
                      <img
                        src={`data:${photo.mimeType};base64,${photo.base64}`}
                        alt={`${copy.scan.photoLabel(index + 1)} — ${copy.scan.rooms[photo.room]}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[15px] font-medium text-[#0E1A1F] fr-tabular">
                        {copy.scan.photoLabel(index + 1)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemovePhoto(photo.id)}
                        className="fr-pressable min-h-[36px] px-2.5 rounded-full bg-white/70 border border-white/80 text-[#0E1A1F] text-[13px] font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>{copy.scan.removePhoto}</span>
                      </button>
                    </div>

                    <div>
                      <p className="text-[13px] text-[#3A4C54] flex items-center gap-1 mb-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>{copy.scan.roomLabel}</span>
                      </p>
                      <div
                        role="group"
                        aria-label={`${copy.scan.photoLabel(index + 1)} ${copy.scan.roomLabel}`}
                        className="flex flex-wrap gap-1.5"
                      >
                        {ROOM_OPTIONS.map((room) => {
                          const isSelected = photo.room === room;
                          return (
                            <button
                              key={room}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => onUpdatePhotoRoom(photo.id, room)}
                              className={`fr-pressable min-h-[34px] px-2.5 py-1 rounded-full text-[13px] font-medium cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                                  : 'bg-white/65 border border-white/80 text-[#0E1A1F]'
                              }`}
                            >
                              {copy.scan.rooms[room]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>
        </div>
      </main>

      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-30 pointer-events-none">
        <div className="glass max-w-[448px] sm:max-w-[656px] mx-auto p-2 pointer-events-auto">
          <button
            type="button"
            disabled={photos.length === 0 || isCompressing || isAnalysing}
            onClick={onAnalyse}
            className={`fr-pressable w-full h-[56px] px-6 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              photos.length === 0 || isCompressing || isAnalysing
                ? 'bg-[#0E1A1F]/20 text-[#3A4C54] cursor-not-allowed'
                : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
            }`}
          >
            <span>{copy.scan.analyseCta(photos.length)}</span>
            <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
