// Shrinks large photos in the browser before upload. Phone photos are often 5–12 MB;
// the server (Vercel) accepts at most ~4.5 MB per request, and smaller files load faster.
export async function resizeImage(file, { maxSize = 2000, quality = 0.85 } = {}) {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file; // unsupported format (e.g. HEIC in some browsers) — let the server decide
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const keepPng = file.type === "image/png" && file.size < 1.5 * 1024 * 1024;
  const type = keepPng ? "image/png" : "image/jpeg";
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  if (!blob) return file;
  const name = file.name.replace(/\.[^.]+$/, keepPng ? ".png" : ".jpg");
  return new File([blob], name, { type });
}
