export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  approximateBytes: number;
}

/**
 * Compresses an image file client-side using HTML5 Canvas so uploaded concert photos,
 * avatars, and stage layouts load rapidly on mobile networks and fit comfortably within
 * Firestore document payload limits.
 */
export async function compressImageFile(
  file: File,
  options: { maxDimension?: number; quality?: number; maxChars?: number } = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 960;
  const initialQuality = options.quality ?? 0.72;
  const maxChars = options.maxChars ?? 190000;

  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const imageBitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to decode image file.'));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

  const scale = Math.min(1, maxDimension / Math.max(imageBitmap.width, imageBitmap.height));
  const width = Math.max(1, Math.round(imageBitmap.width * scale));
  const height = Math.max(1, Math.round(imageBitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas compression is unavailable in this browser.');
  }
  ctx.drawImage(imageBitmap, 0, 0, width, height);

  let quality = initialQuality;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > maxChars && quality > 0.3) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  if (dataUrl.length > maxChars) {
    throw new Error('Image is still too large after compression. Try a smaller photo.');
  }

  return {
    dataUrl,
    width,
    height,
    approximateBytes: Math.round((dataUrl.length * 3) / 4),
  };
}
