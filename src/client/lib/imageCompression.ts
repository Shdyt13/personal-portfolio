/**
 * Client-side image compression to WebP (quality 0.9) preserving alpha transparency,
 * with automatic fallback to PNG if browser WebP encoding is unavailable.
 */

export async function compressImagePreservingAlpha(
  file: File,
  options: { maxDimension?: number; quality?: number } = {},
): Promise<File> {
  const maxDimension = options.maxDimension ?? 1600;
  const quality = options.quality ?? 0.9;

  const imageBitmap = await createImageBitmap(file);
  const { width, height } = imageBitmap;

  let targetW = width;
  let targetH = height;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    targetW = Math.round(width * ratio);
    targetH = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    imageBitmap.close();
    return file;
  }

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(imageBitmap, 0, 0, targetW, targetH);
  imageBitmap.close();

  const baseName = file.name.replace(/\.[^.]+$/, "");

  const webpBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", quality),
  );

  if (webpBlob && webpBlob.type === "image/webp") {
    return new File([webpBlob], `${baseName}.webp`, { type: "image/webp" });
  }

  const pngBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (pngBlob) {
    return new File([pngBlob], `${baseName}.png`, { type: "image/png" });
  }

  return file;
}
