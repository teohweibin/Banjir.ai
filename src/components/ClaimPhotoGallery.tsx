import { ReactNode, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Images,
  Maximize2,
  Pencil,
  X,
} from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import {
  DamageLevel,
  DamagedItem,
  RoomType,
  UploadedPhoto,
  normalizeBoundingBox,
} from '../types/flood';

interface ClaimPhotoGalleryProps {
  photos: UploadedPhoto[];
  items: DamagedItem[];
  copy: CopyBundle;
  renderDamageBadge: (level: DamageLevel) => ReactNode;
  onEditItem: (item: DamagedItem) => void;
  onAddItemForPhoto: (photoIndex: number, room: string) => void;
}

function formatRM(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY')}`;
}

export function ClaimPhotoGallery({
  photos,
  items,
  copy,
  renderDamageBadge,
  onEditItem,
  onAddItemForPhoto,
}: ClaimPhotoGalleryProps) {
  const [selectedRoom, setSelectedRoom] = useState<string>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const itemsByPhoto = useMemo(() => {
    const grouped = new Map<number, DamagedItem[]>();
    photos.forEach((_, idx) => grouped.set(idx, []));
    for (const item of items) {
      if (
        item.photoIndex !== null &&
        item.photoIndex >= 0 &&
        item.photoIndex < photos.length
      ) {
        grouped.get(item.photoIndex)?.push(item);
      }
    }
    return grouped;
  }, [items, photos]);

  const unlinkedItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.photoIndex === null ||
          item.photoIndex < 0 ||
          item.photoIndex >= photos.length,
      ),
    [items, photos.length],
  );

  const linkedCount = items.length - unlinkedItems.length;

  const uniqueRooms = useMemo(() => {
    const seen = new Set<string>();
    const rooms: string[] = [];
    for (const photo of photos) {
      if (photo.room && !seen.has(photo.room)) {
        seen.add(photo.room);
        rooms.push(photo.room);
      }
    }
    return rooms;
  }, [photos]);

  useEffect(() => {
    if (selectedRoom !== 'ALL' && !uniqueRooms.includes(selectedRoom)) {
      setSelectedRoom('ALL');
    }
  }, [selectedRoom, uniqueRooms]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length,
        );
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photos.length]);

  if (photos.length === 0) {
    return null;
  }

  const activeLightboxPhoto =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < photos.length
      ? photos[lightboxIndex]
      : null;
  const activeLightboxItems =
    lightboxIndex !== null ? itemsByPhoto.get(lightboxIndex) ?? [] : [];

  return (
    <div className="space-y-3.5 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-[17px] font-medium text-[#0E1A1F] inline-flex items-center gap-2">
            <Images className="w-4 h-4 text-[#1F7A8C] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.claimPack.photoEvidenceHeading}</span>
          </h3>
          <p className="mt-0.5 text-[14px] text-[#3A4C54]">
            {copy.claimPack.gallerySubtitle}
          </p>
        </div>
        <span className="text-[13px] font-medium text-[#3A4C54] fr-tabular">
          {copy.claimPack.galleryCountSummary(photos.length, linkedCount)}
        </span>
      </div>

      {uniqueRooms.length > 1 && (
        <div
          role="tablist"
          aria-label={copy.claimPack.photoEvidenceHeading}
          className="fr-print-hidden flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedRoom === 'ALL'}
            onClick={() => setSelectedRoom('ALL')}
            className={`fr-pressable h-[36px] px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap cursor-pointer ${
              selectedRoom === 'ALL'
                ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
            }`}
          >
            {copy.claimPack.galleryAllRooms}
          </button>
          {uniqueRooms.map((room) => {
            const label = copy.scan.rooms[room as RoomType] ?? room;
            const isSelected = selectedRoom === room;
            return (
              <button
                key={room}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedRoom(room)}
                className={`fr-pressable h-[36px] px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                    : 'bg-white/75 border border-white/85 text-[#0E1A1F]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        {photos.map((photo, idx) => {
          const roomLabel = copy.scan.rooms[photo.room as RoomType] ?? photo.room;
          const linkedItems = itemsByPhoto.get(idx) ?? [];
          const photoMinRM = linkedItems.reduce((sum, it) => sum + it.estimatedMinRM, 0);
          const photoMaxRM = linkedItems.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
          const isVisible = selectedRoom === 'ALL' || photo.room === selectedRoom;

          return (
            <article
              key={photo.id}
              className={`fr-print-avoid-break fr-print-photo-card rounded-[20px] bg-white/75 border border-white/90 p-3.5 sm:p-4 gap-4 ${
                isVisible ? 'grid grid-cols-1 md:grid-cols-12' : 'hidden print:grid'
              }`}
            >
              {/* Left: scene photo with numbered bounding boxes */}
              <div className="md:col-span-5 space-y-2">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`${copy.claimPack.galleryZoomHint}: ${copy.scan.photoLabel(idx + 1)} — ${roomLabel}`}
                  className="fr-pressable relative block w-full aspect-[4/3] rounded-[14px] overflow-hidden bg-[#0E1A1F]/5 cursor-pointer group text-left"
                >
                  <img
                    src={`data:${photo.mimeType};base64,${photo.base64}`}
                    alt={`${copy.scan.photoLabel(idx + 1)} — ${roomLabel}`}
                    className="w-full h-full object-cover"
                  />

                  {linkedItems.map((item, itemIdx) => {
                    const box = normalizeBoundingBox(item.boundingBox);
                    if (!box) return null;
                    const [ymin, xmin, ymax, xmax] = box;
                    const top = ymin / 10;
                    const left = xmin / 10;
                    const height = Math.max(4, (ymax - ymin) / 10);
                    const width = Math.max(4, (xmax - xmin) / 10);
                    const isCritical = item.damageLevel === 'Total loss';
                    const strokeColor = isCritical
                      ? '#C23B3B'
                      : item.damageLevel === 'Repairable'
                        ? '#B7791F'
                        : '#1F7A8C';

                    return (
                      <div
                        key={item.id}
                        aria-hidden="true"
                        style={{
                          top: `${top}%`,
                          left: `${left}%`,
                          width: `${width}%`,
                          height: `${height}%`,
                          borderColor: strokeColor,
                        }}
                        className="absolute border-2 rounded-[6px] pointer-events-none"
                      >
                        <span
                          style={{ backgroundColor: strokeColor }}
                          className="absolute -top-2.5 -left-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[#FFFFFF] text-[11px] font-medium inline-flex items-center justify-center fr-tabular"
                        >
                          {itemIdx + 1}
                        </span>
                      </div>
                    );
                  })}

                  <span className="fr-print-hidden absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#0E1A1F]/70 text-[#FFFFFF] inline-flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                </button>

                <div className="flex items-center justify-between gap-2 text-[13px] text-[#3A4C54]">
                  <span className="font-medium text-[#0E1A1F]">
                    {copy.scan.photoLabel(idx + 1)} · {roomLabel}
                  </span>
                  <span className="fr-tabular">
                    {copy.review.totalsItemCount(linkedItems.length)}
                  </span>
                </div>
              </div>

              {/* Right: associated damaged items */}
              <div className="md:col-span-7 flex flex-col justify-between gap-3 min-w-0">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#0E1A1F]/10">
                    <h4 className="text-[15px] font-medium text-[#0E1A1F]">
                      {roomLabel} · {copy.scan.photoLabel(idx + 1)}
                    </h4>
                    {linkedItems.length > 0 && (
                      <span className="text-[14px] font-medium text-[#0E1A1F] fr-tabular">
                        {copy.claimPack.galleryPhotoSubtotal}: {formatRM(photoMinRM)} –{' '}
                        {formatRM(photoMaxRM)}
                      </span>
                    )}
                  </div>

                  {linkedItems.length === 0 ? (
                    <div className="py-2 space-y-2">
                      <p className="text-[14px] text-[#3A4C54]">
                        {copy.claimPack.galleryNoLinkedItems}
                      </p>
                      <button
                        type="button"
                        onClick={() => onAddItemForPhoto(idx, photo.room)}
                        className="fr-print-hidden fr-pressable h-[36px] px-3 rounded-full bg-white border border-[#0E1A1F]/15 text-[#0E1A1F] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ClipboardPlus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>{copy.review.addMissedCta}</span>
                      </button>
                    </div>
                  ) : (
                    <ol className="divide-y divide-[#0E1A1F]/10">
                      {linkedItems.map((item, itemIdx) => (
                        <li
                          key={item.id}
                          className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[14px] font-medium text-[#3A4C54] fr-tabular">
                                {itemIdx + 1}.
                              </span>
                              <span className="text-[15px] font-medium text-[#0E1A1F] leading-snug">
                                {item.name}
                              </span>
                              {(item.quantity ?? 1) > 1 && (
                                <span className="text-[13px] text-[#3A4C54] fr-tabular">
                                  ×{item.quantity}
                                </span>
                              )}
                            </div>

                            {item.visualEvidence && (
                              <p className="text-[13px] text-[#3A4C54] leading-snug">
                                {item.visualEvidence}
                              </p>
                            )}

                            <div className="pt-0.5 flex flex-wrap items-center gap-2">
                              {renderDamageBadge(item.damageLevel)}
                              <button
                                type="button"
                                onClick={() => onEditItem(item)}
                                className="fr-print-hidden fr-pressable inline-flex items-center gap-1 text-[12px] font-medium text-[#1F7A8C] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                <span>{copy.claimPack.editItemBtn}</span>
                              </button>
                            </div>
                          </div>

                          <span className="text-[14px] font-medium text-[#0E1A1F] fr-tabular whitespace-nowrap shrink-0">
                            {formatRM(item.estimatedMinRM)}–{formatRM(item.estimatedMaxRM)}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {linkedItems.length > 0 && (
                  <div className="fr-print-hidden pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onAddItemForPhoto(idx, photo.room)}
                      className="fr-pressable inline-flex items-center gap-1 text-[13px] font-medium text-[#1F7A8C] cursor-pointer"
                    >
                      <ClipboardPlus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.review.addMissedCta}</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {unlinkedItems.length > 0 && (
        <div className="fr-print-avoid-break fr-print-card rounded-[18px] bg-white/60 border border-white/85 p-3.5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[14px] font-medium text-[#0E1A1F]">
              {copy.claimPack.galleryUnlinkedHeading}
            </p>
            <span className="text-[13px] text-[#3A4C54] fr-tabular">
              {copy.review.totalsItemCount(unlinkedItems.length)}
            </span>
          </div>
          <ul className="divide-y divide-[#0E1A1F]/10">
            {unlinkedItems.map((item) => (
              <li
                key={item.id}
                className="py-1.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-[14px]"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-medium text-[#0E1A1F]">{item.name}</span>
                  <span className="text-[13px] text-[#3A4C54]">· {item.room}</span>
                  {renderDamageBadge(item.damageLevel)}
                </div>
                <span className="font-medium text-[#0E1A1F] fr-tabular whitespace-nowrap">
                  {formatRM(item.estimatedMinRM)}–{formatRM(item.estimatedMaxRM)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Lightbox modal for full-size photo evidence inspection */}
      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          className="fr-print-hidden fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0E1A1F]/45 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxIndex(null);
            }
          }}
        >
          <div className="glass fr-sheet-up w-full max-w-[780px] max-h-[90dvh] rounded-[28px] p-4 sm:p-5 flex flex-col gap-3.5 overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="gallery-lightbox-title" className="text-[18px] font-medium text-[#0E1A1F]">
                  {copy.scan.photoLabel(lightboxIndex + 1)} ·{' '}
                  {copy.scan.rooms[activeLightboxPhoto.room as RoomType] ??
                    activeLightboxPhoto.room}
                </h3>
                <p className="text-[13px] text-[#3A4C54] fr-tabular">
                  {copy.review.carousel.photoCounter(lightboxIndex + 1, photos.length)} ·{' '}
                  {copy.review.totalsItemCount(activeLightboxItems.length)}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                      }
                      aria-label={copy.review.carousel.prevPhoto}
                      className="glass-sm fr-pressable w-10 h-10 text-[#0E1A1F] inline-flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                      aria-label={copy.review.carousel.nextPhoto}
                      className="glass-sm fr-pressable w-10 h-10 text-[#0E1A1F] inline-flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label={copy.review.sheet.closeLabel}
                  className="glass-sm fr-pressable h-10 px-3.5 text-[#0E1A1F] text-[14px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{copy.review.sheet.closeLabel}</span>
                </button>
              </div>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-[18px] overflow-hidden bg-[#0E1A1F]/5">
              <img
                src={`data:${activeLightboxPhoto.mimeType};base64,${activeLightboxPhoto.base64}`}
                alt={`${copy.scan.photoLabel(lightboxIndex + 1)} — ${activeLightboxPhoto.room}`}
                className="w-full h-full object-cover"
              />
              {activeLightboxItems.map((item, itemIdx) => {
                const box = normalizeBoundingBox(item.boundingBox);
                if (!box) return null;
                const [ymin, xmin, ymax, xmax] = box;
                const top = ymin / 10;
                const left = xmin / 10;
                const height = Math.max(4, (ymax - ymin) / 10);
                const width = Math.max(4, (xmax - xmin) / 10);
                const isCritical = item.damageLevel === 'Total loss';
                const strokeColor = isCritical
                  ? '#C23B3B'
                  : item.damageLevel === 'Repairable'
                    ? '#B7791F'
                    : '#1F7A8C';

                return (
                  <div
                    key={item.id}
                    aria-hidden="true"
                    style={{
                      top: `${top}%`,
                      left: `${left}%`,
                      width: `${width}%`,
                      height: `${height}%`,
                      borderColor: strokeColor,
                    }}
                    className="absolute border-2 rounded-[8px] pointer-events-none"
                  >
                    <span
                      style={{ backgroundColor: strokeColor }}
                      className="absolute -top-3 left-0 min-w-[22px] h-[22px] px-1.5 rounded-full text-[#FFFFFF] text-[12px] font-medium inline-flex items-center justify-center fr-tabular"
                    >
                      {itemIdx + 1}
                    </span>
                  </div>
                );
              })}
            </div>

            {activeLightboxItems.length > 0 && (
              <ol className="rounded-[18px] bg-white/75 border border-white/90 p-3.5 divide-y divide-[#0E1A1F]/10">
                {activeLightboxItems.map((item, itemIdx) => (
                  <li
                    key={item.id}
                    className="py-2 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-[14px] font-medium text-[#3A4C54] fr-tabular">
                        {itemIdx + 1}.
                      </span>
                      <span className="text-[15px] font-medium text-[#0E1A1F]">
                        {item.name}
                      </span>
                      {renderDamageBadge(item.damageLevel)}
                    </div>
                    <span className="text-[14px] font-medium text-[#0E1A1F] fr-tabular whitespace-nowrap">
                      {formatRM(item.estimatedMinRM)}–{formatRM(item.estimatedMaxRM)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
