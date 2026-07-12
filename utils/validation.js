export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB, adjustable per-tool

export function validateFile(file, { allowedTypes = [], maxSize = MAX_FILE_SIZE_BYTES } = {}) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (allowedTypes.length && !allowedTypes.includes(file.type)) {
    return { valid: false, error: `Unsupported file type: ${file.type || 'unknown'}.` };
  }
  if (file.size > maxSize) {
    return { valid: false, error: `File is too large (max ${(maxSize / (1024 * 1024)).toFixed(0)}MB).` };
  }
  return { valid: true, error: null };
}

export function looksLikeBase64(str) {
  if (!str) return false;
  const cleaned = str.replace(/^data:.*;base64,/, '').trim();
  return /^[A-Za-z0-9+/]+={0,2}$/.test(cleaned) && cleaned.length > 0;
}
