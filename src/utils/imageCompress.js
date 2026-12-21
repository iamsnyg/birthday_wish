/**
 * Compresses an uploaded image file to a lightweight WebP/JPEG data URL (max 900px)
 * so Polaroid rendering and Keepsake exports stay fast with low memory usage.
 */
export function compressImageFile(file, maxDim = 900, quality = 0.82) {
  return new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve(URL.createObjectURL(file));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => resolve(URL.createObjectURL(file));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL("image/webp", quality));
        } catch {
          resolve(canvas.toDataURL("image/jpeg", quality));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
