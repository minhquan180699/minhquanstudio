import type { CSSProperties } from 'react';
import type {
  BankOption,
  FontPairId,
  LayerListItem,
  LayerStyle,
  SectionToggleItem,
  StudioState,
  ThemePreset,
} from '../types/studio';

export const STORAGE_KEY = 'mq_studio_dentelle_v2';

export const DENTELLE_ASSETS = {
  silkBg: '/src/assets/images/dentelle_silk_bg_1796876885148.jpg',
  silverTray: '/src/assets/images/dentelle_silver_tray_1796876884530.jpg',
} as const;

export const DEFAULT_MEDIA = {
  heroPhoto: '/src/assets/images/wedding_hero_cover_1796872731885.jpg',
  groomPhoto: '/src/assets/images/wedding_groom_portrait_1796872737614.jpg',
  bridePhoto: '/src/assets/images/wedding_bride_portrait_1796872757837.jpg',
  album: [
    '/src/assets/images/wedding_album_couple_1796872732903.jpg',
    '/src/assets/images/wedding_album_rings_1796872732163.jpg',
    '/src/assets/images/wedding_album_bouquet_1796872747300.jpg',
    '/src/assets/images/wedding_groom_portrait_1796872737614.jpg',
    '/src/assets/images/wedding_hero_cover_1796872731885.jpg',
    '/src/assets/images/wedding_bride_portrait_1796872757837.jpg',
  ],
} as const;

export const THEMES: ThemePreset[] = [
  {
    id: 'dentelle-burgundy',
    name: 'Dentelle — Nhung Đỏ & Lụa Kem',
    primary: '#6E1626',
    accent: '#B08968',
    bg: '#F9F5EE',
    text: '#3A2825',
    velvet: '#3E0A16',
  },
  {
    id: 'dentelle-ivory',
    name: 'Dentelle — Kem Cổ Điển Luxury',
    primary: '#6E5139',
    accent: '#C5A059',
    bg: '#FBF8F3',
    text: '#342B23',
    velvet: '#3D2B1F',
  },
  {
    id: 'dentelle-sage',
    name: 'Dentelle — Xanh Rêu Velvet',
    primary: '#3D5645',
    accent: '#B8A07E',
    bg: '#F7F8F5',
    text: '#263029',
    velvet: '#1E3127',
  },
  {
    id: 'dentelle-rose',
    name: 'Dentelle — Hồng Phấn Lãng Mạn',
    primary: '#9E475D',
    accent: '#C89B94',
    bg: '#FDF7F7',
    text: '#3A282D',
    velvet: '#4D1E2C',
  },
  {
    id: 'dentelle-royal',
    name: 'Dentelle — Xanh Đêm Hoàng Gia',
    primary: '#1E2D4A',
    accent: '#C9A258',
    bg: '#F8F6F1',
    text: '#1F2937',
    velvet: '#111B30',
  },
];

export const BANKS: BankOption[] = [
  { code: 'VCB', name: 'Vietcombank' },
  { code: 'TCB', name: 'Techcombank' },
  { code: 'MB', name: 'MB Bank' },
  { code: 'ACB', name: 'ACB' },
  { code: 'BIDV', name: 'BIDV' },
  { code: 'VPB', name: 'VPBank' },
  { code: 'TPB', name: 'TPBank' },
  { code: 'ICB', name: 'VietinBank' },
];

export const SECTION_LIST: SectionToggleItem[] = [
  { key: 'envelope', label: 'Phong bì nhung đỏ & Dấu sáp hoa hồng' },
  { key: 'countdown', label: 'Đếm ngược Ngày chung đôi' },
  { key: 'family', label: 'Cô dâu & Chú rể (Khung ren oval)' },
  { key: 'story', label: 'Câu chuyện tình yêu' },
  { key: 'calendar', label: 'Lịch ngày cưới đánh dấu tim' },
  { key: 'timeline', label: 'Lịch trình Ngày hôm ấy' },
  { key: 'album', label: 'Album phim Photobooth' },
  { key: 'dresscode', label: 'Dress code Trang phục' },
  { key: 'rsvp', label: 'Hồi âm RSVP & Sổ lưu bút' },
  { key: 'gift', label: 'Hộp mừng cưới VietQR' },
];

export const FONT_OPTIONS = [
  { value: '', label: 'Theo giao diện' },
  { value: "'Cormorant Garamond', serif", label: 'Cormorant Garamond' },
  { value: "'Great Vibes', cursive", label: 'Great Vibes' },
  { value: "'Dancing Script', cursive", label: 'Dancing Script' },
  { value: "'Playfair Display', serif", label: 'Playfair Display' },
  { value: "'Lora', serif", label: 'Lora' },
  { value: "'Be Vietnam Pro', sans-serif", label: 'Be Vietnam Pro' },
  { value: "'Montserrat', sans-serif", label: 'Montserrat' },
  { value: "'Pacifico', cursive", label: 'Pacifico' },
] as const;

export const FONT_PAIRS: { value: FontPairId; label: string }[] = [
  { value: 'romantic', label: 'Dentelle Thư Pháp (Great Vibes + Cormorant)' },
  { value: 'classic', label: 'Cổ điển sang trọng (Playfair + Lora)' },
  { value: 'modern', label: 'Hiện đại tối giản (Cormorant + Be Vietnam Pro)' },
];

export function getDefaultState(): StudioState {
  return {
    settings: { lock390: true },
    theme: {
      id: 'dentelle-burgundy',
      primary: '#6E1626',
      accent: '#B08968',
      bg: '#F9F5EE',
      text: '#3A2825',
      velvet: '#3E0A16',
      effect: 'none',
    },
    typography: {
      pair: 'romantic',
      scaleTitle: 1,
      scaleCouple: 1,
      scaleBody: 1,
    },
    sections: {
      envelope: true,
      countdown: true,
      family: true,
      story: true,
      calendar: true,
      timeline: true,
      album: true,
      dresscode: true,
      gift: true,
      rsvp: true,
    },
    couple: {
      previewGuest: 'Anh Huy',
      topTitle: 'THIỆP MỜI CƯỚI',
      groomShort: 'Hoàng Long',
      brideShort: 'Minh Anh',
      groomBio: 'Kiến trúc sư, mê đĩa than và cà phê đen.',
      brideBio: 'Biên tập viên sách, sưu tầm ren và hoa khô.',
      groomFather: 'Ông Nguyễn Văn Hùng',
      groomMother: 'Bà Trần Thị Mai',
      groomAddress: 'Ba Đình, Hà Nội',
      brideFather: 'Ông Lê Quang Minh',
      brideMother: 'Bà Phạm Thu Hà',
      brideAddress: 'Hoàn Kiếm, Hà Nội',
      inviteTitle: 'Thư mời',
      inviteText:
        'tới dự bữa tiệc thân mật mừng lễ thành hôn của chúng mình. Sự hiện diện của bạn là niềm vinh hạnh cho gia đình hai bên.',
      quote: 'Lưu lại ngày vui',
      storyP1:
        'Chúng mình gặp nhau vào một chiều mưa tháng Mười, khi cả hai cùng trú dưới mái hiên của một hiệu sách cũ. Anh mượn cô cuốn sách đang đọc dở, và hẹn trả vào thứ Bảy tuần sau.',
      storyP2:
        'Cuốn sách ấy đến giờ vẫn chưa được trả. Thay vào đó, sau sáu năm, anh xin được giữ luôn người cho mượn.',
      thankYouNote:
        'Cảm ơn bạn đã dành thời gian đọc tấm thiệp nhỏ này. Thật hạnh phúc nếu được đón bạn trong ngày vui của chúng mình.',
    },
    schedule: {
      date: '2026-12-20',
      time: '17:30',
      city: 'Hà Nội',
      lunarDate: 'Tức ngày 12 tháng 11 năm Bính Ngọ',
      ev1: {
        time: '17:30',
        title: 'Lễ thành hôn',
        venue: 'Biệt thự Hoa Hồng',
        address: 'Số 8 Phan Đình Phùng, Ba Đình, Hà Nội',
        mapUrl:
          'https://www.google.com/maps/search/?api=1&query=Biệt+thự+Hoa+Hồng,+Số+8+Phan+Đình+Phùng,+Ba+Đình,+Hà+Nội',
      },
      ev2: {
        time: '18:45',
        title: 'Tiệc cưới',
        venue: 'Biệt thự Hoa Hồng',
        address: 'Số 8 Phan Đình Phùng, Ba Đình, Hà Nội',
        mapUrl:
          'https://www.google.com/maps/search/?api=1&query=Biệt+thự+Hoa+Hồng,+Số+8+Phan+Đình+Phùng,+Ba+Đình,+Hà+Nội',
      },
      timeline: [
        { id: 'tl-1', time: '17:00', title: 'Đón khách' },
        { id: 'tl-2', time: '17:30', title: 'Lễ thành hôn' },
        { id: 'tl-3', time: '18:15', title: 'Nâng ly chúc mừng' },
        { id: 'tl-4', time: '18:45', title: 'Khai tiệc' },
        { id: 'tl-5', time: '19:30', title: 'Cắt bánh cưới' },
        { id: 'tl-6', time: '20:00', title: 'Khiêu vũ & âm nhạc' },
        { id: 'tl-7', time: '21:30', title: 'Tiễn khách' },
      ],
      dressCodeNote:
        'Rất mong bạn chọn trang phục thanh lịch theo những gam màu ấm dưới đây để khung hình ngày cưới thật hài hòa.',
      dressCodeColors: [
        { name: 'Đỏ rượu vang', hex: '#6B1D2A' },
        { name: 'Nâu taupe', hex: '#9A7C6C' },
        { name: 'Hồng champagne', hex: '#E8D5C8' },
        { name: 'Đen', hex: '#232022' },
      ],
    },
    media: {
      heroPhoto: DEFAULT_MEDIA.heroPhoto,
      groomPhoto: DEFAULT_MEDIA.groomPhoto,
      bridePhoto: DEFAULT_MEDIA.bridePhoto,
      album: [...DEFAULT_MEDIA.album],
      musicMode: 'musicbox',
      musicUrl: '',
    },
    gift: {
      note: 'Sự hiện diện của bạn là món quà quý giá nhất. Nếu muốn gửi thêm lời chúc phúc, bạn có thể dùng hộp mừng cưới.',
      groomBank: 'VCB',
      groomAcc: '0071001234567',
      groomHolder: 'NGUYEN HOANG LONG',
      brideBank: 'TCB',
      brideAcc: '190368889999',
      brideHolder: 'LE MINH ANH',
    },
    rsvp: {
      note: 'Hồi âm giúp chúng mình chuẩn bị thật chu đáo',
      wishes: [
        {
          id: 'seed-1',
          name: 'Chị Thảo',
          side: 'khách nhà gái',
          attend: 'Hân hạnh tham dự',
          msg: 'Chúc hai em trăm năm hạnh phúc, sớm có tin vui nhé!',
        },
        {
          id: 'seed-2',
          name: 'Anh Tuấn',
          side: 'khách nhà trai',
          attend: 'Hân hạnh tham dự',
          msg: 'Chúc mừng Long và Anh! Hẹn gặp hai bạn ở tiệc cưới.',
        },
      ],
    },
    layers: {},
    customLayers: [],
  };
}

export function sanitizeLoadedState(raw: unknown): StudioState {
  const def = getDefaultState();
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Partial<StudioState>;
  return {
    settings: { ...def.settings, ...(r.settings || {}) },
    theme: { ...def.theme, ...(r.theme || {}) },
    typography: { ...def.typography, ...(r.typography || {}) },
    sections: { ...def.sections, ...(r.sections || {}) },
    couple: { ...def.couple, ...(r.couple || {}) },
    schedule: {
      ...def.schedule,
      ...(r.schedule || {}),
      ev1: { ...def.schedule.ev1, ...(r.schedule?.ev1 || {}) },
      ev2: { ...def.schedule.ev2, ...(r.schedule?.ev2 || {}) },
      timeline: Array.isArray(r.schedule?.timeline) ? r.schedule.timeline : def.schedule.timeline,
      dressCodeColors: Array.isArray(r.schedule?.dressCodeColors)
        ? r.schedule.dressCodeColors
        : def.schedule.dressCodeColors,
    },
    media: {
      ...def.media,
      ...(r.media || {}),
      album: Array.isArray(r.media?.album) ? r.media.album : def.media.album,
    },
    gift: { ...def.gift, ...(r.gift || {}) },
    rsvp: {
      ...def.rsvp,
      ...(r.rsvp || {}),
      wishes: Array.isArray(r.rsvp?.wishes)
        ? r.rsvp.wishes.map((w, idx) => ({
            id: w.id || `wish-${idx}`,
            name: String(w.name || ''),
            side: String(w.side || 'khách nhà trai'),
            attend: String(w.attend || 'Hân hạnh tham dự'),
            msg: String(w.msg || ''),
          }))
        : def.rsvp.wishes,
    },
    layers: r.layers && typeof r.layers === 'object' ? r.layers : {},
    customLayers: Array.isArray(r.customLayers) ? r.customLayers : [],
  };
}

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getFontVars(pair: FontPairId): {
  d: string;
  h: string;
  b: string;
  script: string;
} {
  if (pair === 'modern') {
    return {
      d: "'Cormorant Garamond', serif",
      h: "'Cormorant Garamond', serif",
      b: "'Be Vietnam Pro', sans-serif",
      script: "'Dancing Script', cursive",
    };
  }
  if (pair === 'classic') {
    return {
      d: "'Playfair Display', serif",
      h: "'Playfair Display', serif",
      b: "'Lora', serif",
      script: "'Great Vibes', 'Dancing Script', cursive",
    };
  }
  return {
    d: "'Great Vibes', 'Dancing Script', cursive",
    h: "'Cormorant Garamond', serif",
    b: "'Cormorant Garamond', 'Lora', serif",
    script: "'Great Vibes', 'Dancing Script', cursive",
  };
}

const VI_WEEKDAYS = [
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
];

export interface DentelleDateParts {
  weekday: string;
  day: string;
  month: string;
  year: string;
  shortDot: string;
  shortCompact: string;
  fullVi: string;
}

export function formatDentelleDateParts(dateStr: string): DentelleDateParts {
  const [yRaw, mRaw, dRaw] = (dateStr || '2026-12-20').split('-').map(Number);
  const year = Number.isFinite(yRaw) && yRaw > 1900 ? yRaw : 2026;
  const month = Number.isFinite(mRaw) && mRaw >= 1 && mRaw <= 12 ? mRaw : 12;
  const day = Number.isFinite(dRaw) && dRaw >= 1 && dRaw <= 31 ? dRaw : 20;
  const dt = new Date(year, month - 1, day);
  const weekday = VI_WEEKDAYS[dt.getDay()] || 'Chủ nhật';
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const yy = String(year).slice(-2);
  return {
    weekday,
    day: dd,
    month: mm,
    year: String(year),
    shortDot: `${dd} · ${mm} · ${year}`,
    shortCompact: `${dd}.${mm}.${yy}`,
    fullVi: `${weekday}, ngày ${day} tháng ${month} năm ${year}`,
  };
}

export function formatDisplayDate(dateStr: string): string {
  return formatDentelleDateParts(dateStr).shortDot;
}

export function getCoupleInitials(groom: string, bride: string): {
  g: string;
  b: string;
  label: string;
} {
  const pickLastInitial = (name: string, fallback: string) => {
    const words = (name || '').trim().split(/\s+/).filter(Boolean);
    const word = words[words.length - 1] || fallback;
    return word.charAt(0).toUpperCase();
  };
  const g = pickLastInitial(groom, 'L');
  const b = pickLastInitial(bride, 'A');
  return { g, b, label: `${g} & ${b}` };
}

export function buildGoogleCalendarUrl(
  title: string,
  dateStr: string,
  timeStr: string,
  location: string,
  details: string,
): string {
  const [yRaw, mRaw, dRaw] = (dateStr || '2026-12-20').split('-').map(Number);
  const [hRaw, minRaw] = (timeStr || '17:30').split(':').map(Number);
  const start = new Date(
    Date.UTC(
      Number.isFinite(yRaw) ? yRaw : 2026,
      (Number.isFinite(mRaw) ? mRaw : 12) - 1,
      Number.isFinite(dRaw) ? dRaw : 20,
      (Number.isFinite(hRaw) ? hRaw : 17) - 7,
      Number.isFinite(minRaw) ? minRaw : 30,
    ),
  );
  const end = new Date(start.getTime() + 3 * 3600 * 1000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export interface CalendarData {
  month: number;
  year: number;
  weddingDay: number;
  leadingEmpty: number;
  daysInMonth: number;
  weekdays: string[];
}

export function buildCalendarData(dateStr: string): CalendarData {
  const [yRaw, mRaw, dRaw] = (dateStr || '2026-12-20').split('-').map(Number);
  const year = Number.isFinite(yRaw) && yRaw > 1900 ? yRaw : 2026;
  const month = Number.isFinite(mRaw) && mRaw >= 1 && mRaw <= 12 ? mRaw : 12;
  const weddingDay = Number.isFinite(dRaw) && dRaw >= 1 && dRaw <= 31 ? dRaw : 20;
  // Monday-first grid (T2 -> CN) matching Vietnamese Dentelle calendar
  const jsDow = new Date(year, month - 1, 1).getDay();
  const leadingEmpty = (jsDow + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  return {
    month,
    year,
    weddingDay,
    leadingEmpty,
    daysInMonth,
    weekdays: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
  };
}

export interface CountdownValues {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export function computeCountdown(
  dateStr: string,
  timeStr: string,
  nowMs: number = Date.now(),
): CountdownValues {
  const targetStr = `${dateStr || '2026-12-20'}T${timeStr || '17:30'}:00`;
  const targetMs = new Date(targetStr).getTime();
  const diff = Number.isFinite(targetMs) ? Math.max(0, targetMs - nowMs) : 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days: pad(Math.floor(diff / 86400000)),
    hours: pad(Math.floor((diff % 86400000) / 3600000)),
    minutes: pad(Math.floor((diff % 3600000) / 60000)),
    seconds: pad(Math.floor((diff % 60000) / 1000)),
  };
}

export function applyCenterSnap(dx: number, threshold: number = 6): { dx: number; snapped: boolean } {
  if (Math.abs(dx) <= threshold) {
    return { dx: 0, snapped: true };
  }
  return { dx, snapped: false };
}

export function buildLayerStyleObject(
  layer: LayerStyle | undefined,
  isCustom: boolean = false,
): CSSProperties {
  const style: CSSProperties = {};
  const dx = layer?.dx || 0;
  const dy = layer?.dy || 0;
  const sc = layer?.scale || 1;

  if (isCustom) {
    style.transform = `translate(calc(-50% + ${dx}px), ${dy}px) scale(${sc})`;
  } else if (dx !== 0 || dy !== 0 || sc !== 1) {
    style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
  }

  if (layer?.width) {
    style.width = `${layer.width}px`;
    style.maxWidth = 'none';
  }
  if (layer?.fontSize) {
    style.fontSize = `${layer.fontSize}px`;
  }
  if (layer?.lineHeight) {
    style.lineHeight = layer.lineHeight;
  }
  if (layer?.letterSpacing !== undefined && layer?.letterSpacing !== null) {
    style.letterSpacing = `${layer.letterSpacing}px`;
  }
  if (layer?.fontFamily) {
    style.fontFamily = layer.fontFamily;
  }
  if (layer?.color) {
    style.color = layer.color;
  }
  if (layer?.textAlign) {
    style.textAlign = layer.textAlign;
  }
  if (layer?.whiteSpace) {
    style.whiteSpace = layer.whiteSpace;
  }
  if (layer?.zIndex !== undefined && layer?.zIndex !== null) {
    style.zIndex = layer.zIndex;
  }
  return style;
}

export function serializeLayerStyleCss(
  layer: LayerStyle | undefined,
  isCustom: boolean = false,
): string {
  const styles: string[] = [];
  const dx = layer?.dx || 0;
  const dy = layer?.dy || 0;
  const sc = layer?.scale || 1;

  if (isCustom) {
    styles.push(`transform: translate(calc(-50% + ${dx}px), ${dy}px) scale(${sc})`);
  } else if (dx !== 0 || dy !== 0 || sc !== 1) {
    styles.push(`transform: translate(${dx}px, ${dy}px) scale(${sc})`);
  }
  if (layer?.width) styles.push(`width: ${layer.width}px; max-width: none`);
  if (layer?.fontSize) styles.push(`font-size: ${layer.fontSize}px`);
  if (layer?.lineHeight) styles.push(`line-height: ${layer.lineHeight}`);
  if (layer?.letterSpacing !== undefined && layer?.letterSpacing !== null) {
    styles.push(`letter-spacing: ${layer.letterSpacing}px`);
  }
  if (layer?.fontFamily) styles.push(`font-family: ${layer.fontFamily}`);
  if (layer?.color) styles.push(`color: ${layer.color}`);
  if (layer?.textAlign) styles.push(`text-align: ${layer.textAlign}`);
  if (layer?.whiteSpace) styles.push(`white-space: ${layer.whiteSpace}`);
  if (layer?.zIndex !== undefined && layer?.zIndex !== null) {
    styles.push(`z-index: ${layer.zIndex}`);
  }
  return styles.join('; ');
}

export function buildGuestShareUrl(baseUrl: string, guestName: string): string {
  const trimmed = (baseUrl || 'https://mqstudio.vn/thiep-cuoi.html').trim();
  const sep = trimmed.includes('?') ? '&' : '?';
  return `${trimmed}${sep}guest=${encodeURIComponent(guestName.trim() || 'Anh Huy')}`;
}

export function buildVietQrUrl(
  bankCode: string,
  accountNumber: string,
  accountHolder: string,
): string {
  const safeBank = encodeURIComponent(bankCode || 'VCB');
  const safeAcc = encodeURIComponent((accountNumber || '').replace(/\s+/g, ''));
  const safeHolder = encodeURIComponent(accountHolder || '');
  return `https://img.vietqr.io/image/${safeBank}-${safeAcc}-compact2.png?accountName=${safeHolder}`;
}

export function getActiveLayers(state: StudioState): LayerListItem[] {
  const list: LayerListItem[] = [
    ...state.customLayers.map((cl) => ({
      id: cl.id,
      name: cl.name,
      type: (cl.kind === 'sticker' ? 'block' : 'text') as LayerListItem['type'],
      isCustom: true,
    })),
    { id: 'hero-badge', name: 'Tiêu đề bìa thiệp', type: 'text' },
    { id: 'groom-name', name: 'Tên Chú Rể (Bìa)', type: 'text' },
    { id: 'amp-symbol', name: 'Ký hiệu &', type: 'text' },
    { id: 'bride-name', name: 'Tên Cô Dâu (Bìa)', type: 'text' },
    { id: 'wedding-date', name: 'Ngày Cưới (Bìa)', type: 'text' },
    { id: 'hero-photo', name: 'Khung Ren Ảnh Bìa', type: 'block' },
    { id: 'guest-pill', name: 'Tên Khách Mời (Thư mời)', type: 'text' },
    { id: 'invite-title', name: 'Tiêu đề Thư Mời', type: 'text' },
    { id: 'invite-msg', name: 'Nội dung Thư Mời', type: 'text' },
  ];

  if (state.sections.countdown) {
    list.push({ id: 'countdown-widget', name: 'Khối Đếm Ngược', type: 'block' });
  }
  if (state.sections.family) {
    list.push(
      { id: 'family-groom', name: 'Khung Ren Chú Rể', type: 'block' },
      { id: 'family-bride', name: 'Khung Ren Cô Dâu', type: 'block' },
    );
  }
  if (state.sections.story) {
    list.push({ id: 'story-block', name: 'Khối Câu Chuyện', type: 'block' });
  }
  if (state.sections.calendar) {
    list.push({ id: 'calendar-widget', name: 'Khối Lịch Tháng', type: 'block' });
  }
  list.push(
    { id: 'event-1', name: 'Thẻ Sự Kiện 1', type: 'block' },
    { id: 'event-2', name: 'Thẻ Sự Kiện 2', type: 'block' },
  );
  if (state.sections.timeline) {
    list.push({ id: 'timeline-block', name: 'Khối Lịch Trình', type: 'block' });
  }
  if (state.sections.album && state.media.album.length > 0) {
    list.push({ id: 'gallery-block', name: 'Khối Album Photobooth', type: 'block' });
  }
  if (state.sections.dresscode) {
    list.push({ id: 'dresscode-block', name: 'Khối Dress Code', type: 'block' });
  }
  if (state.sections.rsvp) {
    list.push({ id: 'rsvp-block', name: 'Khối Hồi Âm RSVP', type: 'block' });
  }
  if (state.sections.gift) {
    list.push({ id: 'gift-qr', name: 'Khối Hộp Mừng Cưới', type: 'block' });
  }
  list.push({ id: 'footer-text', name: 'Lời Cảm Ơn', type: 'text' });

  return list;
}
