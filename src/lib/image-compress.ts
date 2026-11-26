/**
 * Compresses raster images client-side before sending to /api/albaranes/extract
 * to minimize upload latency and multimodal token usage while preserving OCR legibility.
 * PDFs and small images (< 380 KB) are returned unchanged.
 */
export async function compressDocumentFiles(
  files: File[],
  maxDimension = 1800,
  quality = 0.84,
): Promise<{ files: File[]; savedBytes: number }> {
  const output: File[] = [];
  let savedBytes = 0;

  for (const file of files) {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const isRaster = ["image/jpeg", "image/png", "image/webp"].includes(
      file.type,
    );

    if (isPdf || !isRaster || file.size <= 380 * 1024) {
      output.push(file);
      continue;
    }

    try {
      const compressed = await compressSingleImage(file, maxDimension, quality);
      if (compressed.size < file.size) {
        savedBytes += file.size - compressed.size;
        output.push(compressed);
      } else {
        output.push(file);
      }
    } catch {
      output.push(file);
    }
  }

  return { files: output, savedBytes };
}

async function compressSingleImage(
  file: File,
  maxDimension: number,
  quality: number,
): Promise<File> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("No se pudo decodificar la imagen."));
      el.src = objectUrl;
    });

    const scale = Math.min(
      1,
      maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
    );
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob) return file;

    const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], cleanName, {
      type: "image/jpeg",
      lastModified: file.lastModified,
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
