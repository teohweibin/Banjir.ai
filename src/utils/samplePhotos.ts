import { RoomType, UploadedPhoto } from '../types/flood';
import { compressImageToJpeg } from './imageCompression';

interface SamplePhotoSpec {
  url: string;
  fileName: string;
  room: RoomType;
}

const SAMPLE_PHOTOS: SamplePhotoSpec[] = [
  {
    url: '/samples/living-room.jpg',
    fileName: 'living-room.jpg',
    room: 'Living room',
  },
  {
    url: '/samples/kitchen.jpg',
    fileName: 'kitchen.jpg',
    room: 'Kitchen',
  },
  {
    url: '/samples/bedroom.jpg',
    fileName: 'bedroom.jpg',
    room: 'Bedroom',
  },
];

export async function loadSampleFloodPhotos(): Promise<UploadedPhoto[]> {
  const results: UploadedPhoto[] = [];

  for (const sample of SAMPLE_PHOTOS) {
    const response = await fetch(sample.url);
    if (!response.ok) {
      throw new Error(`Could not load sample photo: ${sample.fileName}`);
    }
    const blob = await response.blob();
    const file = new File([blob], sample.fileName, {
      type: blob.type || 'image/jpeg',
    });
    const compressed = await compressImageToJpeg(file);

    results.push({
      id: `sample-${sample.room.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      base64: compressed.base64,
      mimeType: compressed.mimeType,
      room: sample.room,
      fileName: sample.fileName,
    });
  }

  return results;
}
