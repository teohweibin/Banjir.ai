import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import {
  DamageLevel,
  DamagedItem,
  RoomType,
  UploadedPhoto,
  normalizeBoundingBox,
} from '../types/flood';

interface EvidencePhotoCarouselProps {
  photos: UploadedPhoto[];
  items: DamagedItem[];
  copy: CopyBundle;
  isSweepActive: boolean;
  revealedItemIds: Set<string>;
  isRevealComplete: boolean;
  onSelectItem: (item: DamagedItem) => void;
}

interface PhotoSlideProps {
  photo: UploadedPhoto;
  photoIndex: number;
  totalPhotos: number;
  slideItems: DamagedItem[];
  copy: CopyBundle;
  isSweepActive: boolean;
  revealedItemIds: Set<string>;
  isRevealComplete: boolean;
  onSelectItem: (item: DamagedItem) => void;
}

function getBoxColors(level: DamageLevel) {
  if (level === 'Total loss') {
    return {
      border: '#C23B3B',
      fill: 'rgba(194, 59, 59, 0.14)',
      labelBg: '#C23B3B',
      labelText: '#FFFFFF',
    };
  }
  if (level === 'Repairable') {
    return {
      border: '#B7791F',
      fill: 'rgba(183, 121, 31, 0.14)',
      labelBg: '#B7791F',
      labelText: '#FFFFFF',
    };
  }
  return {
    border: '#2E7D5B',
    fill: 'rgba(46, 125, 91, 0.14)',
    labelBg: '#2E7D5B',
    labelText: '#FFFFFF',
  };
}

function PhotoSlide({
  photo,
  photoIndex,
  totalPhotos,
  slideItems,
  copy,
  isSweepActive,
  revealedItemIds,
  isRevealComplete,
  onSelectItem,
}: PhotoSlideProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [renderedSize, setRenderedSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const measureImage = useCallback(() => {
    const el = imgRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    setRenderedSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;

    measureImage();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureImage();
      });
      observer.observe(el);
    }

    window.addEventListener('resize', measureImage);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureImage);
    };
  }, [measureImage, photo.base64]);

  const validBoxItems = slideItems.filter((item) => normalizeBoundingBox(item.boundingBox) !== null);
  const roomLabel = copy.scan.rooms[photo.room as RoomType] ?? photo.room;

  return (
    <article className="w-full shrink-0 snap-center glass p-3 space-y-2.5">
      <div className="aspect-[4/3] w-full bg-white/40 rounded-[20px] flex items-center justify-center p-1.5 overflow-hidden">
        <div className="relative flex items-center justify-center max-w-full max-h-full overflow-hidden rounded-[14px]">
          <img
            ref={imgRef}
            src={`data:${photo.mimeType};base64,${photo.base64}`}
            alt={`${copy.review.carousel.photoCounter(photoIndex + 1, totalPhotos)} — ${roomLabel}`}
            onLoad={measureImage}
            className="block max-h-full max-w-full w-auto h-auto object-contain select-none"
          />

          {isSweepActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="fr-scan-line-wrap absolute inset-0">
                <div className="w-full h-1 bg-[#1F7A8C] shadow-[0_0_16px_4px_rgba(31,122,140,0.75)]" />
              </div>
            </div>
          )}

          {renderedSize.width > 0 && renderedSize.height > 0 && (
            <div className="absolute inset-0 pointer-events-none">
              {validBoxItems.map((item) => {
                const box = normalizeBoundingBox(item.boundingBox);
                if (!box) return null;

                const isVisible = isRevealComplete || revealedItemIds.has(item.id);
                if (!isVisible) return null;

                const [ymin, xmin, ymax, xmax] = box;
                const top = (ymin / 1000) * renderedSize.height;
                const left = (xmin / 1000) * renderedSize.width;
                const height = Math.max(16, ((ymax - ymin) / 1000) * renderedSize.height);
                const width = Math.max(16, ((xmax - xmin) / 1000) * renderedSize.width);

                const colors = getBoxColors(item.damageLevel);
                const labelInside = top < 26;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item)}
                    aria-label={`${item.name} (${copy.review.damageLevels[item.damageLevel]})`}
                    style={{
                      top: `${top}px`,
                      left: `${left}px`,
                      width: `${width}px`,
                      height: `${height}px`,
                      borderColor: colors.border,
                      backgroundColor: colors.fill,
                    }}
                    className="fr-pressable pointer-events-auto absolute border-[2px] rounded-[8px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1A1F] fr-box-reveal"
                  >
                    <span
                      style={{
                        backgroundColor: colors.labelBg,
                        color: colors.labelText,
                      }}
                      className={`absolute left-0 px-1.5 py-0.5 text-[12px] font-medium leading-tight rounded-[6px] max-w-[150px] truncate shadow-sm pointer-events-none ${
                        labelInside ? 'top-0.5' : '-top-[22px]'
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-[15px]">
        <div className="font-medium text-[#0E1A1F]">
          <span>{roomLabel}</span>
          <span className="text-[#3A4C54]"> · </span>
          <span className="text-[#3A4C54] fr-tabular">
            {copy.review.carousel.photoCounter(photoIndex + 1, totalPhotos)}
          </span>
        </div>
        <span className="text-[#3A4C54] fr-tabular">
          {copy.review.carousel.spottedCount(validBoxItems.length)}
        </span>
      </div>
    </article>
  );
}

export function EvidencePhotoCarousel({
  photos,
  items,
  copy,
  isSweepActive,
  revealedItemIds,
  isRevealComplete,
  onSelectItem,
}: EvidencePhotoCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [photos.length]);

  function handleScroll() {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(photos.length - 1, idx));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  }

  function scrollToIndex(targetIndex: number) {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(photos.length - 1, targetIndex));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  }

  if (photos.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="evidence-carousel-heading" className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2
          id="evidence-carousel-heading"
          className="text-[20px] font-medium text-[#0E1A1F] inline-flex items-center gap-2"
        >
          <Images className="w-5 h-5 text-[#1F7A8C] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{copy.review.carousel.heading}</span>
        </h2>
        <p className="text-[14px] text-[#3A4C54]">{copy.review.carousel.hint}</p>
      </div>

      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory gap-3 scroll-smooth"
      >
        {photos.map((photo, index) => (
          <PhotoSlide
            key={photo.id}
            photo={photo}
            photoIndex={index}
            totalPhotos={photos.length}
            slideItems={items.filter((it) => it.photoIndex === index)}
            copy={copy}
            isSweepActive={isSweepActive}
            revealedItemIds={revealedItemIds}
            isRevealComplete={isRevealComplete}
            onSelectItem={onSelectItem}
          />
        ))}
      </div>

      {photos.length > 1 && (
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => scrollToIndex(activeIndex - 1)}
            className={`glass-sm fr-pressable min-h-[42px] px-3.5 text-[15px] font-medium inline-flex items-center gap-1 whitespace-nowrap ${
              activeIndex === 0
                ? 'opacity-45 text-[#3A4C54] cursor-not-allowed'
                : 'text-[#0E1A1F] cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.review.carousel.prevPhoto}</span>
          </button>

          <span className="text-[15px] text-[#3A4C54] fr-tabular">
            {copy.review.carousel.photoCounter(activeIndex + 1, photos.length)}
          </span>

          <button
            type="button"
            disabled={activeIndex === photos.length - 1}
            onClick={() => scrollToIndex(activeIndex + 1)}
            className={`glass-sm fr-pressable min-h-[42px] px-3.5 text-[15px] font-medium inline-flex items-center gap-1 whitespace-nowrap ${
              activeIndex === photos.length - 1
                ? 'opacity-45 text-[#3A4C54] cursor-not-allowed'
                : 'text-[#0E1A1F] cursor-pointer'
            }`}
          >
            <span>{copy.review.carousel.nextPhoto}</span>
            <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
