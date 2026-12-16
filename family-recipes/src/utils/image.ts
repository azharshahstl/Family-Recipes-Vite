// Shrinks a photo in the browser and returns it as a JPEG data URL, so it can
// be stored as a string in Firestore. Firestore counts a string's size in
// bytes, and data URLs are plain ASCII, so string length == bytes used.

export const THUMBNAIL_MAX_DIMENSION = 480;
export const THUMBNAIL_MAX_LENGTH = 40_000; // ~40 KB, stored on the recipe

export const FULL_MAX_DIMENSION = 1280;
export const FULL_MAX_LENGTH = 600_000; // ~600 KB, stored in recipeImages

const MIN_QUALITY = 0.4;

const loadImage = async (file: File): Promise<ImageBitmap> => {
  try {
    // Respects the photo's EXIF rotation, so phone pictures are not sideways.
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      "That photo format isn't supported by this browser. Please choose a JPEG or PNG.",
    );
  }
};

const encode = (
  bitmap: ImageBitmap,
  maxDimension: number,
  quality: number,
): string => {
  const scale = Math.min(
    1,
    maxDimension / Math.max(bitmap.width, bitmap.height),
  );
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the photo.");

  // JPEG has no transparency; fill white so transparent PNGs don't turn black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", quality);
};

// Lowers JPEG quality first, then image size, until it fits within maxLength.
const compress = (
  bitmap: ImageBitmap,
  maxDimension: number,
  maxLength: number,
): string => {
  let dimension = maxDimension;

  while (dimension >= 160) {
    for (let quality = 0.82; quality >= MIN_QUALITY; quality -= 0.1) {
      const dataUrl = encode(bitmap, dimension, quality);
      if (dataUrl.length <= maxLength) return dataUrl;
    }
    dimension = Math.round(dimension * 0.8);
  }

  throw new Error("Could not shrink the photo enough. Please try another one.");
};

export interface ProcessedImage {
  thumbnail: string;
  full: string;
}

export const processRecipeImage = async (
  file: File,
): Promise<ProcessedImage> => {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }

  const bitmap = await loadImage(file);
  try {
    return {
      thumbnail: compress(
        bitmap,
        THUMBNAIL_MAX_DIMENSION,
        THUMBNAIL_MAX_LENGTH,
      ),
      full: compress(bitmap, FULL_MAX_DIMENSION, FULL_MAX_LENGTH),
    };
  } finally {
    bitmap.close();
  }
};
