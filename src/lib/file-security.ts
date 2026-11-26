/**
 * Validates file magic bytes to prevent MIME spoofing (e.g. HTML/SVG/JS disguised as JPG/PDF).
 */
export function validateFileSignature(
  bytes: Buffer,
  claimedMime: string,
): { valid: boolean; detectedMime: string | null } {
  if (!bytes || bytes.length < 8) {
    return { valid: false, detectedMime: null };
  }

  // PDF: "%PDF-"
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return {
      valid: claimedMime === "application/pdf",
      detectedMime: "application/pdf",
    };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return {
      valid: claimedMime === "image/jpeg",
      detectedMime: "image/jpeg",
    };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return {
      valid: claimedMime === "image/png",
      detectedMime: "image/png",
    };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return {
      valid: claimedMime === "image/webp",
      detectedMime: "image/webp",
    };
  }

  return { valid: false, detectedMime: null };
}

/**
 * Sanitizes filenames and enforces strict tenant prefix isolation against path traversal.
 */
export function sanitizeStorageFilename(name: string): string {
  const base = (name || "documento")
    .split("/")
    .pop()!
    .split("\\")
    .pop()!
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, ".");
  return base.slice(0, 120) || "documento";
}

export function assertSafeTenantStoragePath(
  path: string,
  restaurantId: number,
): string {
  const clean = (path || "").trim();
  if (
    !clean ||
    clean.includes("..") ||
    clean.includes("\\") ||
    clean.includes("\0") ||
    clean.startsWith("/")
  ) {
    throw new Error("Ruta de archivo inválida.");
  }
  const expectedPrefix = `${restaurantId}/`;
  if (!clean.startsWith(expectedPrefix)) {
    throw new Error("Acceso denegado: el archivo pertenece a otro local.");
  }
  return clean;
}
