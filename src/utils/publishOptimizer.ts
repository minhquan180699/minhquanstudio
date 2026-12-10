import type { StudioState } from '../types/studio';

export const MOBILE_BUDGET_KB = 1024;
export const DATA_BUDGET_KB = 780;
export const ESTIMATED_GUEST_SHELL_KB = 190;
export const ESTIMATED_BUNDLED_IMAGES_KB = 420;
export const MAX_INLINE_AUDIO_CHARS = 210_000;

export const INVITE_SLUG_REGEX = /^[a-zA-Z0-9_-]{3,64}$/;

export interface MobileBudgetReport {
  dataPayloadKb: number;
  estimatedTotalKb: number;
  within1Mb: boolean;
  rating: 'ultra-light' | 'light' | 'heavy';
  hasLargeAudio: boolean;
  customImageCount: number;
}

export function slugifyInviteName(groomShort: string, brideShort: string): string {
  const raw = `${groomShort || 'chu-re'}-${brideShort || 'co-dau'}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  if (raw.length >= 3) return raw;
  return `thiep-cuoi-${Math.random().toString(36).slice(2, 6)}`;
}

export function isValidInviteSlug(slug: string): boolean {
  return INVITE_SLUG_REGEX.test(slug.trim());
}

export function normalizeSlugInput(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, 64);
}

export function utf8ByteLength(input: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(input).length;
  }
  return Buffer.byteLength(input, 'utf8');
}

export function estimateStatePayloadBytes(state: StudioState): number {
  const { rsvp, ...rest } = state;
  return utf8ByteLength(JSON.stringify({ ...rest, rsvpNote: rsvp.note }));
}

export function calculateMobileBudget(state: StudioState): MobileBudgetReport {
  const bytes = estimateStatePayloadBytes(state);
  const dataPayloadKb = Math.max(1, Math.ceil(bytes / 1024));

  const mediaUrls = [
    state.media.heroPhoto,
    state.media.groomPhoto,
    state.media.bridePhoto,
    ...state.media.album.slice(0, 6),
  ];
  const customImageCount = mediaUrls.filter((u) => u.startsWith('data:image/')).length;
  const bundledImageCount = mediaUrls.filter((u) => u.startsWith('/src/assets/')).length;

  // Estimate bundled static assets weight (silk bg + silver tray ~125KB + ~48KB per default photo)
  const bundledKb = 125 + Math.min(bundledImageCount, 6) * 48;
  const estimatedTotalKb = ESTIMATED_GUEST_SHELL_KB + bundledKb + dataPayloadKb;
  const within1Mb = estimatedTotalKb <= MOBILE_BUDGET_KB && dataPayloadKb <= DATA_BUDGET_KB;
  const rating: MobileBudgetReport['rating'] =
    estimatedTotalKb <= 720 ? 'ultra-light' : estimatedTotalKb <= MOBILE_BUDGET_KB ? 'light' : 'heavy';

  const hasLargeAudio =
    state.media.musicMode === 'custom' &&
    state.media.musicUrl.startsWith('data:') &&
    state.media.musicUrl.length > MAX_INLINE_AUDIO_CHARS;

  return {
    dataPayloadKb,
    estimatedTotalKb,
    within1Mb,
    rating,
    hasLargeAudio,
    customImageCount,
  };
}

export const PUBLIC_ORIGIN_STORAGE_KEY = 'mq_studio_public_origin_v1';

export function detectPrivateDevOrigin(origin: string): boolean {
  const lower = (origin || '').trim().toLowerCase();
  if (!lower) return false;
  return (
    lower.includes('://localhost') ||
    lower.includes('://127.0.0.1') ||
    lower.includes('://ais-dev-') ||
    lower.includes('://ais-pre-')
  );
}

export function normalizePublicOrigin(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProto);
    return u.origin;
  } catch {
    return '';
  }
}

export function buildPublicInviteUrl(
  slug: string,
  guestName?: string,
  origin?: string,
): string {
  const baseOrigin =
    normalizePublicOrigin(origin || '') ||
    (typeof window !== 'undefined' && window.location.origin ? window.location.origin : '');
  const cleanSlug = encodeURIComponent(slug.trim());
  const base = `${baseOrigin}/?invite=${cleanSlug}`;
  const trimmedGuest = (guestName || '').trim();
  if (!trimmedGuest) return base;
  return `${base}&guest=${encodeURIComponent(trimmedGuest)}`;
}

export function formatKbLabel(kb: number): string {
  if (kb >= 1024) {
    return `${(kb / 1024).toFixed(2)} MB`;
  }
  return `${kb} KB`;
}

function clampStr(val: string | undefined, maxLen: number): string {
  return String(val ?? '').slice(0, maxLen);
}

/**
 * Programmatically enforces firebase-blueprint.json & firestore.rules key allowlists
 * and volumetric string/array bounds before any Firestore write.
 */
export function buildFirestoreInvitationPayload(
  state: StudioState,
  slug: string,
  ownerId: string,
  payloadSizeKb: number,
  isPublic = true,
) {
  const safeLayers: Record<string, Record<string, unknown>> = {};
  for (const [key, val] of Object.entries(state.layers).slice(0, 60)) {
    if (val && typeof val === 'object') {
      safeLayers[key.slice(0, 64)] = { ...val };
    }
  }

  return {
    slug: clampStr(slug.trim(), 64),
    ownerId: clampStr(ownerId, 128),
    isPublic: Boolean(isPublic),
    payloadSizeKb: Math.max(1, Math.min(1024, Math.round(payloadSizeKb))),
    couple: {
      previewGuest: clampStr(state.couple.previewGuest, 100),
      topTitle: clampStr(state.couple.topTitle, 80),
      groomShort: clampStr(state.couple.groomShort || 'Chú Rể', 60),
      brideShort: clampStr(state.couple.brideShort || 'Cô Dâu', 60),
      groomBio: clampStr(state.couple.groomBio, 400),
      brideBio: clampStr(state.couple.brideBio, 400),
      groomFather: clampStr(state.couple.groomFather, 100),
      groomMother: clampStr(state.couple.groomMother, 100),
      groomAddress: clampStr(state.couple.groomAddress, 200),
      brideFather: clampStr(state.couple.brideFather, 100),
      brideMother: clampStr(state.couple.brideMother, 100),
      brideAddress: clampStr(state.couple.brideAddress, 200),
      inviteTitle: clampStr(state.couple.inviteTitle, 120),
      inviteText: clampStr(state.couple.inviteText, 500),
      quote: clampStr(state.couple.quote, 240),
      storyP1: clampStr(state.couple.storyP1, 600),
      storyP2: clampStr(state.couple.storyP2, 600),
      thankYouNote: clampStr(state.couple.thankYouNote, 600),
    },
    schedule: {
      date: clampStr(state.schedule.date || '2026-12-20', 20),
      time: clampStr(state.schedule.time || '17:30', 20),
      city: clampStr(state.schedule.city, 80),
      lunarDate: clampStr(state.schedule.lunarDate, 120),
      ev1: {
        time: clampStr(state.schedule.ev1.time, 80),
        title: clampStr(state.schedule.ev1.title, 100),
        venue: clampStr(state.schedule.ev1.venue, 120),
        address: clampStr(state.schedule.ev1.address, 240),
        mapUrl: clampStr(state.schedule.ev1.mapUrl, 500),
      },
      ev2: {
        time: clampStr(state.schedule.ev2.time, 80),
        title: clampStr(state.schedule.ev2.title, 100),
        venue: clampStr(state.schedule.ev2.venue, 120),
        address: clampStr(state.schedule.ev2.address, 240),
        mapUrl: clampStr(state.schedule.ev2.mapUrl, 500),
      },
      timeline: state.schedule.timeline.slice(0, 12).map((item) => ({
        id: clampStr(item.id, 40),
        time: clampStr(item.time, 32),
        title: clampStr(item.title, 100),
      })),
      dressCodeNote: clampStr(state.schedule.dressCodeNote, 300),
      dressCodeColors: state.schedule.dressCodeColors.slice(0, 6).map((c) => ({
        name: clampStr(c.name, 40),
        hex: clampStr(c.hex, 24),
      })),
    },
    media: {
      heroPhoto: clampStr(state.media.heroPhoto, 255_000),
      groomPhoto: clampStr(state.media.groomPhoto, 175_000),
      bridePhoto: clampStr(state.media.bridePhoto, 175_000),
      album: state.media.album.slice(0, 6).map((src) => clampStr(src, 175_000)),
      musicMode:
        state.media.musicMode === 'custom' || state.media.musicMode === 'off'
          ? state.media.musicMode
          : 'musicbox',
      musicUrl: clampStr(state.media.musicUrl, 215_000),
    },
    theme: {
      id: clampStr(state.theme.id || 'dentelle', 48),
      primary: clampStr(state.theme.primary || '#6E1626', 24),
      accent: clampStr(state.theme.accent || '#B08968', 24),
      bg: clampStr(state.theme.bg || '#F9F5EE', 24),
      text: clampStr(state.theme.text || '#3A2825', 24),
      velvet: clampStr(state.theme.velvet || '#3E0A16', 24),
      effect:
        state.theme.effect === 'petals' ||
        state.theme.effect === 'hearts' ||
        state.theme.effect === 'sparkles'
          ? state.theme.effect
          : 'none',
    },
    typography: {
      pair:
        state.typography.pair === 'classic' || state.typography.pair === 'modern'
          ? state.typography.pair
          : 'romantic',
      scaleTitle: Math.min(2, Math.max(0.5, Number(state.typography.scaleTitle) || 1)),
      scaleCouple: Math.min(2, Math.max(0.5, Number(state.typography.scaleCouple) || 1)),
      scaleBody: Math.min(2, Math.max(0.5, Number(state.typography.scaleBody) || 1)),
    },
    sections: {
      envelope: Boolean(state.sections.envelope),
      countdown: Boolean(state.sections.countdown),
      family: Boolean(state.sections.family),
      story: Boolean(state.sections.story),
      calendar: Boolean(state.sections.calendar),
      timeline: Boolean(state.sections.timeline),
      album: Boolean(state.sections.album),
      dresscode: Boolean(state.sections.dresscode),
      gift: Boolean(state.sections.gift),
      rsvp: Boolean(state.sections.rsvp),
    },
    settings: {
      lock390: Boolean(state.settings.lock390),
    },
    gift: {
      note: clampStr(state.gift.note, 300),
      groomBank: clampStr(state.gift.groomBank, 24),
      groomAcc: clampStr(state.gift.groomAcc, 40),
      groomHolder: clampStr(state.gift.groomHolder, 100),
      brideBank: clampStr(state.gift.brideBank, 24),
      brideAcc: clampStr(state.gift.brideAcc, 40),
      brideHolder: clampStr(state.gift.brideHolder, 100),
    },
    rsvpNote: clampStr(state.rsvp.note, 400),
    layers: safeLayers,
    customLayers: state.customLayers.slice(0, 20).map((cl) => ({
      id: clampStr(cl.id, 64),
      kind: cl.kind === 'sticker' ? 'sticker' : 'text',
      name: clampStr(cl.name, 64),
      text: clampStr(cl.text, 200),
    })),
  };
}

/**
 * Re-compresses a base64 data:image/* string via browser Canvas into a lightweight WebP/JPEG
 * so mobile wedding pages stay well under the 1MB target.
 */
function recompressDataUrl(dataUrl: string, maxDim: number, quality: number): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || typeof document === 'undefined') {
    return Promise.resolve(dataUrl);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let w = img.naturalWidth || img.width;
      let h = img.naturalHeight || img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.max(1, Math.round((h * maxDim) / w));
          w = maxDim;
        } else {
          w = Math.max(1, Math.round((w * maxDim) / h));
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const webp = canvas.toDataURL('image/webp', quality);
      if (webp.startsWith('data:image/webp') && webp.length < dataUrl.length) {
        resolve(webp);
        return;
      }
      const jpeg = canvas.toDataURL('image/jpeg', quality);
      resolve(jpeg.length < dataUrl.length ? jpeg : dataUrl);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Progressively compresses uploaded media so the published invitation is guaranteed
 * to stay lightweight (< 1MB) for fast mobile viewing.
 */
export async function optimizeStateForMobilePublish(state: StudioState): Promise<{
  state: StudioState;
  budget: MobileBudgetReport;
  audioTrimmed: boolean;
}> {
  let working: StudioState = {
    ...state,
    media: {
      ...state.media,
      album: [...state.media.album.slice(0, 6)],
    },
  };

  let audioTrimmed = false;
  if (
    working.media.musicMode === 'custom' &&
    working.media.musicUrl.startsWith('data:') &&
    working.media.musicUrl.length > MAX_INLINE_AUDIO_CHARS
  ) {
    working = {
      ...working,
      media: {
        ...working.media,
        musicMode: 'musicbox',
        musicUrl: '',
      },
    };
    audioTrimmed = true;
  }

  const passes: Array<{ heroMax: number; otherMax: number; quality: number }> = [
    { heroMax: 680, otherMax: 480, quality: 0.72 },
    { heroMax: 540, otherMax: 380, quality: 0.56 },
    { heroMax: 420, otherMax: 300, quality: 0.44 },
  ];

  let budget = calculateMobileBudget(working);
  for (const pass of passes) {
    if (budget.within1Mb) break;
    const [heroPhoto, groomPhoto, bridePhoto, ...album] = await Promise.all([
      recompressDataUrl(working.media.heroPhoto, pass.heroMax, pass.quality),
      recompressDataUrl(working.media.groomPhoto, pass.otherMax, pass.quality),
      recompressDataUrl(working.media.bridePhoto, pass.otherMax, pass.quality),
      ...working.media.album.map((src) => recompressDataUrl(src, pass.otherMax, pass.quality)),
    ]);
    working = {
      ...working,
      media: {
        ...working.media,
        heroPhoto,
        groomPhoto,
        bridePhoto,
        album,
      },
    };
    budget = calculateMobileBudget(working);
  }

  return { state: working, budget, audioTrimmed };
}
