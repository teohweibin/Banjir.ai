import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { BoundingBox, UploadedPhoto, normalizeBoundingBox } from '../types/flood';

interface CroppedItemThumbnailProps {
  photo: UploadedPhoto | null;
  boundingBox: BoundingBox | null;
  alt: string;
}

export function CroppedItemThumbnail({
  photo,
  boundingBox,
  alt,
}: CroppedItemThumbnailProps) {
  const validBox = normalizeBoundingBox(boundingBox);
  const fullSrc = photo ? `data:${photo.mimeType};base64,${photo.base64}` : null;
  const [croppedSrc, setCroppedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!fullSrc || !validBox) {
      setCroppedSrc(null);
      return;
    }

    const [ymin, xmin, ymax, xmax] = validBox;
    const img = new Image();

    img.onload = () => {
      if (cancelled) return;
      try {
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;
        if (!natW || !natH) {
          setCroppedSrc(null);
          return;
        }

        const sx = Math.max(0, Math.floor((xmin / 1000) * natW));
        const sy = Math.max(0, Math.floor((ymin / 1000) * natH));
        const sw = Math.max(1, Math.min(natW - sx, Math.ceil(((xmax - xmin) / 1000) * natW)));
        const sh = Math.max(1, Math.min(natH - sy, Math.ceil(((ymax - ymin) / 1000) * natH)));

        const maxThumbSide = 240;
        const scale = Math.min(1, maxThumbSide / Math.max(sw, sh));
        const destW = Math.max(1, Math.round(sw * scale));
        const destH = Math.max(1, Math.round(sh * scale));

        const canvas = document.createElement('canvas');
        canvas.width = destW;
        canvas.height = destH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setCroppedSrc(null);
          return;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, destW, destH);
        const resultUrl = canvas.toDataURL('image/jpeg', 0.85);
        if (!cancelled) {
          setCroppedSrc(resultUrl);
        }
      } catch {
        if (!cancelled) {
          setCroppedSrc(null);
        }
      }
    };

    img.onerror = () => {
      if (!cancelled) {
        setCroppedSrc(null);
      }
    };

    img.src = fullSrc;

    return () => {
      cancelled = true;
    };
  }, [fullSrc, validBox?.[0], validBox?.[1], validBox?.[2], validBox?.[3]]);

  if (!fullSrc) {
    return <Package className="w-7 h-7 text-[#475569]" aria-hidden="true" />;
  }

  return (
    <img
      src={croppedSrc || fullSrc}
      alt={alt}
      className="w-full h-full object-cover"
    />
  );
}
