import type { StudioState } from '../types/studio';
import { DENTELLE_ASSETS } from './studioLogic';

export function compressImageFile(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', 0.72);
        const jpeg = canvas.toDataURL('image/jpeg', 0.74);
        resolve(webp.startsWith('data:image/webp') && webp.length < jpeg.length ? webp : jpeg);
      };
      img.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = () => reject(new Error('Không thể mở tệp ảnh'));
    reader.readAsDataURL(file);
  });
}

export function readAudioAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => resolve(String(ev.target?.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp âm thanh'));
    reader.readAsDataURL(file);
  });
}

export function imageUrlToDataUrl(url: string, maxDim: number): Promise<string> {
  if (!url || url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return Promise.resolve(url);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(url);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      } catch {
        resolve(url);
      }
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}

export interface InlinedExportBundle {
  state: StudioState;
  silkBg: string;
  silverTray: string;
}

/**
 * Inlines bundled relative /src/assets/images/* URLs as compressed base64 data URLs
 * so the downloaded thiep-cuoi.html opens 100% self-contained offline.
 */
export async function inlineStateImagesForExport(
  state: StudioState,
): Promise<InlinedExportBundle> {
  const [heroPhoto, groomPhoto, bridePhoto, silkBg, silverTray, ...album] = await Promise.all([
    imageUrlToDataUrl(state.media.heroPhoto, 900),
    imageUrlToDataUrl(state.media.groomPhoto, 480),
    imageUrlToDataUrl(state.media.bridePhoto, 480),
    imageUrlToDataUrl(DENTELLE_ASSETS.silkBg, 960),
    imageUrlToDataUrl(DENTELLE_ASSETS.silverTray, 720),
    ...state.media.album.map((src) => imageUrlToDataUrl(src, 720)),
  ]);
  return {
    state: {
      ...state,
      media: {
        ...state.media,
        heroPhoto,
        groomPhoto,
        bridePhoto,
        album,
      },
    },
    silkBg,
    silverTray,
  };
}
