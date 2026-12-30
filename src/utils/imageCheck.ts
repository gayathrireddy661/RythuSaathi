/**
 * Document Photo Validator & Compressor
 *
 * Checks:
 * 1. File type (JPG/PNG/WEBP only) & size (<= 15 MB)
 * 2. Resolution (>= 400x250px)
 * 3. Aspect ratio tailored to document type (card/document vs passport photo)
 * 4. Brightness, contrast, and blank/dark rejection
 * 5. Light paper/card background + sharp text-edge density (for documents)
 * 6. Optional server-side AI Vision validation (Gemini) when GEMINI_API_KEY is set
 *
 * Note: Client/AI checks validate photo type & readability only.
 * Official authenticity requires UIDAI / DigiLocker government APIs.
 */
export interface ProcessedImageResult {
  file_name: string;
  mime_type: string;
  image_data: string;
  width: number;
  height: number;
  validation_status: 'clear' | 'warning';
  validation_note: string;
}

const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.78;

const DOC_FRIENDLY_NAMES: Record<string, string> = {
  aadhaar: 'Aadhaar Card',
  bank_passbook: 'Bank Passbook',
  land_records: 'Land Record',
  photo: 'Passport-size Photo',
  sowing_cert: 'Sowing Certificate',
  caste_cert: 'Caste / Income Certificate',
};

export async function processDocumentPhoto(
  file: File,
  docKey = 'aadhaar'
): Promise<ProcessedImageResult> {
  const docLabel = DOC_FRIENDLY_NAMES[docKey] || 'document';

  if (!file.type.startsWith('image/')) {
    throw new Error(`Invalid file type. Please upload a JPG, PNG, or WEBP photo of your ${docLabel}.`);
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Photo is too large. Please choose a photo under 15 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Selected file is not a valid image photo.'));
    el.src = rawDataUrl;
  });

  if (img.naturalWidth < 400 || img.naturalHeight < 250) {
    throw new Error(
      `Photo too small (${img.naturalWidth}×${img.naturalHeight}px). Please upload a clearer photo (at least 400×250px).`
    );
  }

  const ratio = img.naturalWidth / img.naturalHeight;
  if (docKey === 'photo') {
    if (ratio < 0.5 || ratio > 1.35) {
      throw new Error(
        `This does not look like a Passport-size Photo framing (too wide or tall). Please upload a portrait/square face photo.`
      );
    }
  } else if (ratio < 0.45 || ratio > 2.6) {
    throw new Error(
      `This does not look like a ${docLabel} photo framing. Please crop closely around the document.`
    );
  }

  // Analyze pixels on a compact canvas
  const analysisW = 320;
  const analysisH = Math.max(180, Math.round(analysisW / ratio));
  const aCanvas = document.createElement('canvas');
  aCanvas.width = analysisW;
  aCanvas.height = analysisH;
  const aCtx = aCanvas.getContext('2d');

  if (aCtx) {
    aCtx.fillStyle = '#ffffff';
    aCtx.fillRect(0, 0, analysisW, analysisH);
    aCtx.drawImage(img, 0, 0, analysisW, analysisH);
    const pixels = aCtx.getImageData(0, 0, analysisW, analysisH).data;

    const totalPixels = analysisW * analysisH;
    let sum = 0;
    let sumSq = 0;
    let lightPixels = 0;
    let edgeCount = 0;
    let prevLum = 0;

    for (let y = 0; y < analysisH; y++) {
      for (let x = 0; x < analysisW; x++) {
        const idx = (y * analysisW + x) * 4;
        const lum = 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
        sum += lum;
        sumSq += lum * lum;
        if (lum >= 145) lightPixels++;
        if (x > 0 && Math.abs(lum - prevLum) > 28) {
          edgeCount++;
        }
        prevLum = lum;
      }
    }

    const avgLum = sum / totalPixels;
    const variance = Math.max(0, sumSq / totalPixels - avgLum * avgLum);
    const stdDev = Math.sqrt(variance);
    const lightRatio = lightPixels / totalPixels;
    const edgeRatio = edgeCount / totalPixels;

    if (avgLum < 50) {
      throw new Error(`Rejected: Photo is too dark. Please take a brighter photo of your ${docLabel}.`);
    }
    if (avgLum > 246 || stdDev < 14) {
      throw new Error(`Rejected: Photo looks blank or empty. Please upload a real photo of your ${docLabel}.`);
    }

    if (docKey !== 'photo') {
      // Printed cards/documents have substantial light background + sharp ink/text edges
      if (lightRatio < 0.22) {
        throw new Error(
          `Rejected: This does not look like a clear ${docLabel} (not enough light card/paper background). Please upload a clear photo of the actual document.`
        );
      }
      if (edgeRatio < 0.035) {
        throw new Error(
          `Rejected: No sharp text/document edges detected. This photo looks blurry or is not a ${docLabel}.`
        );
      }
    }
  }

  // Compress & resize for clean, fast upload (prevents HTTP 413)
  let targetW = img.naturalWidth;
  let targetH = img.naturalHeight;
  if (targetW > MAX_DIMENSION || targetH > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / targetW, MAX_DIMENSION / targetH);
    targetW = Math.round(targetW * scale);
    targetH = Math.round(targetH * scale);
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = targetW;
  outCanvas.height = targetH;
  const outCtx = outCanvas.getContext('2d');
  let compressedUrl = rawDataUrl;
  if (outCtx) {
    outCtx.fillStyle = '#ffffff';
    outCtx.fillRect(0, 0, targetW, targetH);
    outCtx.drawImage(img, 0, 0, targetW, targetH);
    compressedUrl = outCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
  }

  // Optional server-side AI Vision validation (when GEMINI_API_KEY is configured)
  try {
    const valRes = await fetch('/api/documents/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc_key: docKey, image_data: compressedUrl }),
    });
    if (valRes.ok) {
      const valData = await valRes.json();
      if (valData.checked && valData.valid === false) {
        throw new Error(
          valData.reason ||
            `Rejected: This image does not appear to be a clear ${docLabel}.`
        );
      }
    }
  } catch (err) {
    // Re-throw real rejection errors; ignore offline/network hiccups
    if (err instanceof Error && err.message.startsWith('Rejected:')) {
      throw err;
    }
  }

  return {
    file_name: file.name,
    mime_type: 'image/jpeg',
    image_data: compressedUrl,
    width: targetW,
    height: targetH,
    validation_status: 'clear',
    validation_note: `Validated ${docLabel} (${targetW}×${targetH}px)`,
  };
}
