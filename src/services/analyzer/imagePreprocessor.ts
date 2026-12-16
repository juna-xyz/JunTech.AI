export interface PreparedScreenshot {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
  sizeBytes: number;
  previewDataUrl: string;
}

const ALLOWED_INPUT_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const TARGET_MAX_COMPRESSED_BYTES = 1.8 * 1024 * 1024;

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
      reject(new Error('IMAGE_LOAD_FAILED'));
    };
    img.src = objectUrl;
  });
}

function estimateBase64Bytes(base64: string): number {
  const clean = base64.replace(/^data:[^;]+;base64,/, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - padding;
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export async function prepareScreenshotImage(
  file: File,
  language: 'id' | 'en' = 'id'
): Promise<PreparedScreenshot> {
  if (!ALLOWED_INPUT_MIME.has(file.type)) {
    throw new Error(
      language === 'en'
        ? 'Unsupported format. Choose a PNG, JPEG, or WebP screenshot.'
        : 'Format tidak didukung. Pilih file screenshot PNG, JPEG, atau WebP.'
    );
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(
      language === 'en'
        ? 'Original file exceeds 12MB. Please crop or pick a smaller screenshot.'
        : 'Ukuran file asli melebihi 12MB. Potong bagian penting atau pilih gambar yang lebih kecil.'
    );
  }

  let img: HTMLImageElement;
  try {
    img = await loadImageElement(file);
  } catch {
    throw new Error(
      language === 'en'
        ? 'Failed to read image file. Make sure the file is not corrupted.'
        : 'Gagal membaca gambar. Pastikan file screenshot tidak rusak.'
    );
  }

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    throw new Error(
      language === 'en' ? 'Invalid image dimensions.' : 'Dimensi gambar tidak valid.'
    );
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(
      language === 'en'
        ? 'Canvas image processor unavailable in this browser.'
        : 'Pemroses gambar Canvas tidak tersedia di peramban ini.'
    );
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const qualities = [0.82, 0.72, 0.62];
  let selectedDataUrl = canvas.toDataURL('image/jpeg', qualities[0]);
  let selectedBytes = estimateBase64Bytes(selectedDataUrl);

  for (let i = 1; i < qualities.length && selectedBytes > TARGET_MAX_COMPRESSED_BYTES; i += 1) {
    selectedDataUrl = canvas.toDataURL('image/jpeg', qualities[i]);
    selectedBytes = estimateBase64Bytes(selectedDataUrl);
  }

  if (selectedBytes > TARGET_MAX_COMPRESSED_BYTES) {
    throw new Error(
      language === 'en'
        ? 'Compressed screenshot still exceeds 1.8MB. Please crop closer to the message.'
        : 'Screenshot masih terlalu besar (> 1.8MB). Silakan crop lebih dekat ke bagian pesan.'
    );
  }

  const base64 = selectedDataUrl.replace(/^data:[^;]+;base64,/, '');

  return {
    base64,
    mimeType: 'image/jpeg',
    width,
    height,
    sizeBytes: selectedBytes,
    previewDataUrl: selectedDataUrl,
  };
}
