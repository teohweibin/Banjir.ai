const MAX_LONGEST_SIDE = 1280;
const JPEG_QUALITY = 0.78;

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i;

export interface CompressedImageResult {
  base64: string;
  mimeType: 'image/jpeg';
}

export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) {
    return true;
  }
  if (!file.type && ALLOWED_IMAGE_EXTENSIONS.test(file.name)) {
    return true;
  }
  return false;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to read image file: ${file.name}`));
    };
    img.src = objectUrl;
  });
}

export async function compressImageToJpeg(file: File): Promise<CompressedImageResult> {
  if (!isImageFile(file)) {
    throw new Error(`Not an image file: ${file.name}`);
  }

  const img = await loadImageElement(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error(`Invalid image dimensions: ${file.name}`);
  }

  const longestSide = Math.max(srcWidth, srcHeight);
  const scale = longestSide > MAX_LONGEST_SIDE ? MAX_LONGEST_SIDE / longestSide : 1;

  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not prepare image processor.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) {
    throw new Error(`Failed to encode JPEG for ${file.name}`);
  }

  return {
    base64: dataUrl.slice(commaIndex + 1),
    mimeType: 'image/jpeg',
  };
}
